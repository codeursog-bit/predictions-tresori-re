# """
# GPS DE L'ARGENT - MOTEUR DE PRÉDICTION
# Architecture : NestJS → Python → NestJS
# - Pas de BDD Python (juste calculs)
# - Lit african_holidays.json pour les fêtes
# - Reçoit données via stdin (JSON)
# - Retourne prédictions via stdout (JSON)
# """

# #!/usr/bin/env python3
# """
# GPS DE L'ARGENT - MOTEUR DE PRÉDICTION
# Version : 2.0
# Architecture : NestJS → Python → NestJS

# - Pas de BDD Python (autonome)
# - Lit african_holidays.json pour les fêtes africaines
# - Reçoit données via stdin (JSON de NestJS)
# - Retourne prédictions via stdout (JSON)
# """

# import sys
# import json
# import os
# import warnings
# from datetime import datetime, timedelta
# from typing import List, Dict, Optional, Tuple
# import io
# from pathlib import Path

# import pandas as pd
# import numpy as np
# from prophet import Prophet

# # ============================================================================
# # CONFIGURATION
# # ============================================================================

# sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
# sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
# warnings.filterwarnings('ignore')

# # Chemin absolu du fichier JSON (même dossier que ce script)
# SCRIPT_DIR = Path(__file__).parent
# HOLIDAYS_JSON_PATH = SCRIPT_DIR / 'african_holidays.json'

# CONFIG = {
#     'min_historical_days': 14,
#     'default_prediction_days': 30,
#     'interval_width': 0.80,         # 80% (compromis prudence/action)
#     'safety_margin': 200000,        # Marge de sécurité en FCFA/GNF
#     'holidays_json_path': str(HOLIDAYS_JSON_PATH)
# }

# # ============================================================================
# # CHARGEMENT DES FÊTES DEPUIS JSON (REMPLACE LA BDD)
# # ============================================================================

# def load_african_holidays(country_code: str) -> List[Dict]:
#     """
#     🎯 LIT LE FICHIER JSON AU LIEU DE REQUÊTER UNE BDD
    
#     Args:
#         country_code: Code pays (CI, SN, CD, etc.)
    
#     Retourne les fêtes formatées pour Prophet :
#     [
#         {
#             'ds': datetime,
#             'holiday': 'Noël',
#             'lower_window': 0,
#             'upper_window': 15,
#             'impact_sales': 1.8,
#             'impact_payments': 0.6
#         },
#         ...
#     ]
#     """
#     events = []
    
#     try:
#         json_path = CONFIG['holidays_json_path']
        
#         # Vérifier existence du fichier
#         if not os.path.exists(json_path):
#             print(f"⚠️ ATTENTION : {json_path} introuvable !", file=sys.stderr)
#             print(f"   Les prédictions seront moins précises sans les fêtes.", file=sys.stderr)
#             return events
        
#         # Charger le JSON
#         with open(json_path, 'r', encoding='utf-8') as f:
#             data = json.load(f)
        
#         current_year = datetime.now().year
#         years_to_load = [current_year - 1, current_year, current_year + 1]
        
#         # ========================================
#         # 1. FÊTES GLOBALES (Noël, Ramadan, Rentrée, etc.)
#         # ========================================
#         for holiday in data.get('holidays', []):
            
#             # Fêtes avec dates simples (Noël, Pâques, Tabaski, Aïd)
#             if 'dates' in holiday:
#                 for year_str, date_str in holiday['dates'].items():
#                     year = int(year_str)
#                     if year not in years_to_load:
#                         continue
                    
#                     events.append({
#                         'ds': pd.to_datetime(date_str),
#                         'holiday': holiday['name'],
#                         'lower_window': -holiday['impact'].get('pre_event_boost_days', 0),
#                         'upper_window': holiday['impact'].get('duration_days', 1),
#                         'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
#                         'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
#                     })
            
#             # Fêtes avec périodes (Ramadan, Rentrée scolaire)
#             elif 'periods' in holiday:
#                 for year_str, period in holiday['periods'].items():
#                     year = int(year_str)
#                     if year not in years_to_load:
#                         continue
                    
#                     start_date = pd.to_datetime(period['start'])
#                     end_date = pd.to_datetime(period['end'])
                    
#                     # Créer un événement pour chaque jour de la période
#                     date_range = pd.date_range(start=start_date, end=end_date, freq='D')
#                     for date in date_range:
#                         events.append({
#                             'ds': date,
#                             'holiday': holiday['name'],
#                             'lower_window': 0,
#                             'upper_window': 0,
#                             'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
#                             'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
#                         })
        
#         # ========================================
#         # 2. FÊTES NATIONALES (par pays)
#         # ========================================
#         national = data.get('national_holidays', {}).get(country_code, [])
#         for holiday in national:
#             month, day = holiday['date'].split('-')
            
#             for year in years_to_load:
#                 events.append({
#                     'ds': pd.to_datetime(f"{year}-{month}-{day}"),
#                     'holiday': holiday['name'],
#                     'lower_window': 0,
#                     'upper_window': holiday['impact'].get('duration_days', 1),
#                     'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
#                     'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
#                 })
        
#         # ========================================
#         # 3. ÉVÉNEMENTS CLIMATIQUES (Saison des pluies)
#         # ========================================
#         climate = data.get('climate_events', {})
#         for event_key, event_data in climate.items():
#             if country_code in event_data.get('countries', []):
#                 for year in years_to_load:
#                     for month in event_data.get('months', []):
#                         # Ajouter tous les jours du mois
#                         month_start = pd.to_datetime(f"{year}-{month:02d}-01")
#                         month_end = month_start + pd.offsets.MonthEnd(0)
                        
#                         date_range = pd.date_range(start=month_start, end=month_end, freq='D')
#                         for date in date_range:
#                             events.append({
#                                 'ds': date,
#                                 'holiday': event_data['name'],
#                                 'lower_window': 0,
#                                 'upper_window': 0,
#                                 'impact_sales': event_data['impact'].get('sales_multiplier', 1.0),
#                                 'impact_payments': event_data['impact'].get('payments_multiplier', 1.0)
#                             })
        
#         # Log succès
#         print(f"✅ {len(events)} événements chargés depuis {json_path}", file=sys.stderr)
        
#     except FileNotFoundError:
#         print(f"⚠️ Fichier {json_path} introuvable", file=sys.stderr)
#     except json.JSONDecodeError as e:
#         print(f"⚠️ Erreur JSON : {str(e)}", file=sys.stderr)
#     except Exception as e:
#         print(f"⚠️ Erreur chargement fêtes : {str(e)}", file=sys.stderr)
    
#     return events


# # ============================================================================
# # PRÉDICTION FACTURES (Logique métier intelligente)
# # ============================================================================

# def predict_customer_payments(unpaid_invoices: List[Dict], customer_stats: Dict) -> pd.DataFrame:
#     """
#     Calcule QUAND les factures seront réellement payées.
    
#     Utilise :
#     - Les stats clients (fiabilité, retard moyen) de NestJS
#     - La date d'échéance ajustée selon l'historique du client
    
#     Args:
#         unpaid_invoices: Factures non payées
#         customer_stats: Statistiques par client (de la BDD NestJS)
    
#     Returns:
#         DataFrame avec dates prévues et montants pondérés
#     """
#     payments = []
    
#     for inv in unpaid_invoices:
#         client_id = inv.get('clientId') or inv.get('client_id')
#         stats = customer_stats.get(client_id, {})
        
#         # Date ajustée = Date due + Retard moyen du client
#         avg_delay = stats.get('averageDelayDays', 0) or stats.get('average_delay_days', 0)
#         due_date = pd.to_datetime(inv.get('dueDate') or inv.get('due_date'))
#         predicted_date = due_date + timedelta(days=int(avg_delay))
        
#         # Probabilité de paiement (score de fiabilité du client)
#         reliability = inv.get('probability', 0.8)
#         if client_id and client_id in customer_stats:
#             reliability = stats.get('reliabilityScore', 0.8) or stats.get('reliability_score', 0.8)
        
#         # Montant pondéré par la probabilité
#         # Si client paie 80% du temps, on compte 80% du montant
#         weighted_amount = float(inv['amount']) * reliability
        
#         payments.append({
#             'ds': predicted_date,
#             'amount': weighted_amount,
#             'raw_amount': float(inv['amount']),
#             'confidence': reliability,
#             'client_id': client_id
#         })
    
#     return pd.DataFrame(payments) if payments else pd.DataFrame(columns=['ds', 'amount', 'confidence'])


# # ============================================================================
# # PRÉPARATION DES DONNÉES PROPHET
# # ============================================================================

# def prepare_prophet_data(historical_data: List[Dict], events: List[Dict]) -> Tuple[pd.DataFrame, pd.DataFrame]:
#     """
#     Transforme les données historiques + événements pour Prophet.
    
#     Args:
#         historical_data: Transactions passées
#         events: Fêtes chargées depuis JSON
    
#     Returns:
#         (df_train, holidays_df) pour Prophet
#     """
    
#     # Historique des transactions
#     df = pd.DataFrame(historical_data)
#     df = df.rename(columns={'date': 'ds', 'amount': 'y'})
#     df['ds'] = pd.to_datetime(df['ds'])
#     df = df.sort_values('ds').groupby('ds').sum(numeric_only=True).reset_index()
    
#     # Événements (fêtes)
#     holidays_df = pd.DataFrame(events) if events else pd.DataFrame()
    
#     # Créer le régresseur 'sales_multiplier' (impact des fêtes sur les ventes)
#     df['sales_multiplier'] = 1.0
#     if not holidays_df.empty and 'impact_sales' in holidays_df.columns:
#         for _, event in holidays_df.iterrows():
#             mask = df['ds'] == event['ds']
#             if mask.any():
#                 df.loc[mask, 'sales_multiplier'] = event['impact_sales']
    
#     return df, holidays_df


# # ============================================================================
# # CALCUL DU SOLDE CUMULÉ (CORRECTION MATHÉMATIQUE FINALE)
# # ============================================================================

# def calculate_cashflow(
#     model: Prophet,
#     df_train: pd.DataFrame,
#     current_balance: float,
#     periods: int,
#     predicted_invoices: pd.DataFrame,
#     upcoming_expenses: List[Dict],
#     holidays_df: pd.DataFrame
# ) -> List[Dict]:
#     """
#     🎯 CALCUL DES PRÉDICTIONS AVEC CUMUL CORRECT DE L'INCERTITUDE
    
#     Exemple de résultat :
#     Jour 1 : Pessimiste = 1,450k | Moyen = 1,500k | Optimiste = 1,550k
#     Jour 2 : Pessimiste = 1,400k | Moyen = 1,500k | Optimiste = 1,600k
#               └─ L'incertitude s'élargit correctement ! ✅
    
#     Args:
#         model: Modèle Prophet entraîné
#         df_train: Données d'entraînement
#         current_balance: Solde actuel
#         periods: Nombre de jours à prédire
#         predicted_invoices: Factures prévues
#         upcoming_expenses: Dépenses à venir
#         holidays_df: Événements/fêtes
    
#     Returns:
#         Liste de prédictions jour par jour
#     """
    
#     # 1. Prédiction Prophet (tendances de fond)
#     future = model.make_future_dataframe(periods=periods, freq='D')
    
#     # Ajouter le régresseur pour les dates futures
#     future['sales_multiplier'] = 1.0
#     if not holidays_df.empty and 'impact_sales' in holidays_df.columns:
#         for _, event in holidays_df.iterrows():
#             mask = future['ds'] == event['ds']
#             if mask.any():
#                 future.loc[mask, 'sales_multiplier'] = event.get('impact_sales', 1.0)
    
#     forecast = model.predict(future)
#     predictions = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(periods)
    
#     # 2. Préparer les dépenses futures
#     expenses_df = pd.DataFrame(upcoming_expenses)
#     if not expenses_df.empty:
#         expenses_df['date'] = pd.to_datetime(expenses_df['date'])
    
#     # 3. BOUCLE DE CUMUL (LA CORRECTION MATHÉMATIQUE CRITIQUE)
#     results = []
    
#     # 🚀 INITIALISATION DES 3 CUMULS SÉPARÉS (ESSENTIEL !)
#     cumul_mean = float(current_balance)
#     cumul_pessimistic = float(current_balance)
#     cumul_optimistic = float(current_balance)
    
#     for _, row in predictions.iterrows():
#         date = row['ds']
        
#         # A. Flux tendanciel (Prophet)
#         trend_mean = float(row['yhat'])
#         trend_lower = float(row['yhat_lower'])
#         trend_upper = float(row['yhat_upper'])
        
#         # B. Factures clients prévues ce jour
#         invoices_today = predicted_invoices[predicted_invoices['ds'] == date] if not predicted_invoices.empty else pd.DataFrame()
#         inv_amount = invoices_today['amount'].sum() if not invoices_today.empty else 0.0
#         inv_amount_pessimistic = inv_amount * 0.9  # Pire cas : seulement 90% des factures
        
#         # C. Dépenses du jour
#         exp_amount = 0.0
#         if not expenses_df.empty:
#             exp_today = expenses_df[expenses_df['date'] == date]
#             exp_amount = exp_today['amount'].sum() if not exp_today.empty else 0.0
        
#         # D. Flux nets du jour
#         net_mean = trend_mean + inv_amount - exp_amount
#         net_lower = trend_lower + inv_amount_pessimistic - exp_amount
#         net_upper = trend_upper + inv_amount - exp_amount
        
#         # E. 🎯 CUMUL CORRECT (PROPAGATION DE L'INCERTITUDE)
#         # Chaque borne se cumule avec SA borne précédente, pas avec la moyenne !
#         cumul_mean += net_mean
#         cumul_pessimistic += net_lower      # ✅ Cumul du pire scénario
#         cumul_optimistic += net_upper       # ✅ Cumul du meilleur scénario
        
#         days_from_now = (date - pd.Timestamp.now()).days
        
#         results.append({
#             'date': date.strftime('%Y-%m-%d'),
#             'days_from_now': days_from_now,
#             'flow_trend': round(trend_mean, 2),
#             'flow_invoices': round(inv_amount, 2),
#             'flow_expenses': round(exp_amount, 2),
#             'balance_mean': round(cumul_mean, 2),
#             'balance_pessimistic': round(cumul_pessimistic, 2),
#             'balance_optimistic': round(cumul_optimistic, 2),
#             'uncertainty_range': round(cumul_optimistic - cumul_pessimistic, 2)
#         })
    
#     return results


# # ============================================================================
# # ANALYSE & GÉNÉRATION D'ALERTES
# # ============================================================================

# def analyze_results(results: List[Dict], unpaid_invoices: List[Dict]) -> Dict:
#     """
#     Génère alertes et recommandations basées sur le solde PESSIMISTE.
    
#     Args:
#         results: Prédictions jour par jour
#         unpaid_invoices: Factures impayées
    
#     Returns:
#         Dict avec 'alerts' et 'recommendations'
#     """
#     alerts = []
#     recommendations = []
    
#     safety_margin = CONFIG['safety_margin']
#     min_balance = float('inf')
#     first_danger_date = None
    
#     # Analyser chaque jour
#     for day in results:
#         pessimistic = day['balance_pessimistic']
        
#         if pessimistic < min_balance:
#             min_balance = pessimistic
        
#         # Alerte critique : déficit
#         if pessimistic < 0 and not first_danger_date:
#             first_danger_date = day['date']
#             alerts.append({
#                 'severity': 'critical',
#                 'icon': '🔴',
#                 'date': day['date'],
#                 'days_until': day['days_from_now'],
#                 'balance': pessimistic,
#                 'message': f"DÉFICIT CRITIQUE : {abs(pessimistic):,.0f} FCFA le {day['date']}"
#             })
        
#         # Alerte warning : solde bas
#         elif pessimistic < safety_margin and pessimistic >= 0:
#             if not any(a['severity'] == 'warning' for a in alerts):
#                 alerts.append({
#                     'severity': 'warning',
#                     'icon': '⚠️',
#                     'date': day['date'],
#                     'days_until': day['days_from_now'],
#                     'balance': pessimistic,
#                     'message': f"Solde bas : {pessimistic:,.0f} FCFA prévu"
#                 })
    
#     # Générer recommandations
#     if first_danger_date and unpaid_invoices:
#         top_invoices = sorted(unpaid_invoices, key=lambda x: x['amount'], reverse=True)[:3]
#         total_recoverable = sum(inv['amount'] for inv in top_invoices)
        
#         recommendations.append({
#             'type': 'collection',
#             'priority': 1,
#             'title': 'Relances urgentes',
#             'description': f"Contactez {len(top_invoices)} clients pour récupérer {total_recoverable:,.0f} FCFA",
#             'action': f"Couvre le déficit prévu le {first_danger_date}",
#             'invoices': [inv.get('id') for inv in top_invoices]
#         })
    
#     return {'alerts': alerts, 'recommendations': recommendations}


# # ============================================================================
# # MAIN (Point d'entrée du script)
# # ============================================================================

# def main():
#     """
#     Point d'entrée principal.
    
#     Workflow :
#     1. Lit JSON depuis stdin (envoyé par NestJS)
#     2. Charge les fêtes depuis african_holidays.json
#     3. Entraîne Prophet
#     4. Calcule les prédictions
#     5. Génère alertes
#     6. Retourne JSON via stdout
#     """
#     try:
#         # 1. Lire l'input JSON (envoyé par NestJS via stdin)
#         input_str = sys.stdin.read()
#         if not input_str:
#             raise ValueError("Aucune donnée reçue via stdin")
        
#         data = json.loads(input_str)
        
#         # 2. Extraire les données
#         history = data.get('historical_data', [])
#         balance = float(data.get('current_balance', 0))
#         unpaid = data.get('unpaid_invoices', [])
#         expenses = data.get('upcoming_payments', [])
#         customer_stats = data.get('customer_stats', {})
#         country = data.get('country', 'CI')
#         prediction_days = data.get('prediction_days', CONFIG['default_prediction_days'])
        
#         # Validation minimale
#         if len(history) < CONFIG['min_historical_days']:
#             raise ValueError(f"Minimum {CONFIG['min_historical_days']} jours d'historique requis")
        
#         # 3. Charger les fêtes depuis JSON (au lieu de BDD)
#         events = load_african_holidays(country)
        
#         # 4. Préparer les données
#         df_train, holidays_df = prepare_prophet_data(history, events)
#         predicted_invoices = predict_customer_payments(unpaid, customer_stats)
        
#         # 5. Entraîner Prophet
#         print("🤖 Entraînement du modèle Prophet...", file=sys.stderr)
#         model = Prophet(
#             interval_width=CONFIG['interval_width'],
#             holidays=holidays_df if not holidays_df.empty else None,
#             seasonality_mode='multiplicative',
#             yearly_seasonality=True,
#             weekly_seasonality=True,
#             daily_seasonality=False
#         )
        
#         # Ajouter le régresseur (impact des fêtes)
#         model.add_regressor('sales_multiplier')
#         model.fit(df_train)
#         print("✅ Modèle entraîné", file=sys.stderr)
        
#         # 6. Calculer les prédictions
#         predictions = calculate_cashflow(
#             model, df_train, balance,
#             prediction_days,
#             predicted_invoices, expenses, holidays_df
#         )
        
#         # 7. Analyser & générer alertes
#         analysis = analyze_results(predictions, unpaid)
        
#         # 8. Sortie JSON (vers NestJS)
#         output = {
#             'success': True,
#             'predictions': predictions,
#             'alerts': analysis['alerts'],
#             'recommendations': analysis['recommendations'],
#             'meta': {
#                 'events_used': len(events),
#                 'model_version': '2.0',
#                 'country': country,
#                 'interval_width': CONFIG['interval_width']
#             }
#         }
        
#         print(json.dumps(output, ensure_ascii=False))
    
#     except ValueError as e:
#         # Erreur de validation
#         error_output = {
#             'success': False,
#             'error': f"Validation error: {str(e)}"
#         }
#         print(json.dumps(error_output, ensure_ascii=False), file=sys.stderr)
#         sys.exit(1)
    
#     except Exception as e:
#         # Erreur inattendue
#         import traceback
#         error_output = {
#             'success': False,
#             'error': str(e),
#             'traceback': traceback.format_exc()
#         }
#         print(json.dumps(error_output, ensure_ascii=False), file=sys.stderr)
#         sys.exit(1)


# if __name__ == "__main__":
#     main()







#!/usr/bin/env python3
"""
GPS DE L'ARGENT - MOTEUR DE PRÉDICTION
Version : 2.1 (Corrigée avec sécurités anti-explosion)
Architecture : NestJS → Python → NestJS

Corrections apportées :
- Plafonnement des flux aberrants basé sur l'historique
- Paramètres Prophet adaptatifs selon la quantité de données
- Mode conservateur avec peu de données (< 30 jours)
"""

#!/usr/bin/env python3
"""
GPS DE L'ARGENT - MOTEUR DE PRÉDICTION
Version : 2.1 (Corrigée avec sécurités anti-explosion)
Architecture : NestJS → Python → NestJS

Corrections apportées :
- Plafonnement des flux aberrants basé sur l'historique
- Paramètres Prophet adaptatifs selon la quantité de données
- Mode conservateur avec peu de données (< 30 jours)
"""

import sys
import json
import os
import warnings
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Tuple
import io
from pathlib import Path

import pandas as pd
import numpy as np
from prophet import Prophet

# ============================================================================
# CONFIGURATION
# ============================================================================

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
warnings.filterwarnings('ignore')

# Chemin absolu du fichier JSON (même dossier que ce script)
SCRIPT_DIR = Path(__file__).parent
HOLIDAYS_JSON_PATH = SCRIPT_DIR / 'african_holidays.json'

CONFIG = {
    'min_historical_days': 14,
    'default_prediction_days': 30,
    'interval_width': 0.80,         # 80% (compromis prudence/action)
    'safety_margin': 200000,        # Marge de sécurité en FCFA/GNF
    'holidays_json_path': str(HOLIDAYS_JSON_PATH)
}

# ============================================================================
# CHARGEMENT DES FÊTES DEPUIS JSON (REMPLACE LA BDD)
# ============================================================================

def load_african_holidays(country_code: str) -> List[Dict]:
    """
    🎯 LIT LE FICHIER JSON AU LIEU DE REQUÊTER UNE BDD
    
    Args:
        country_code: Code pays (CI, SN, CD, etc.)
    
    Retourne les fêtes formatées pour Prophet :
    [
        {
            'ds': datetime,
            'holiday': 'Noël',
            'lower_window': 0,
            'upper_window': 15,
            'impact_sales': 1.8,
            'impact_payments': 0.6
        },
        ...
    ]
    """
    events = []
    
    try:
        json_path = CONFIG['holidays_json_path']
        
        # Vérifier existence du fichier
        if not os.path.exists(json_path):
            print(f"⚠️ ATTENTION : {json_path} introuvable !", file=sys.stderr)
            print(f"   Les prédictions seront moins précises sans les fêtes.", file=sys.stderr)
            return events
        
        # Charger le JSON
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        current_year = datetime.now().year
        years_to_load = [current_year - 1, current_year, current_year + 1]
        
        # ========================================
        # 1. FÊTES GLOBALES (Noël, Ramadan, Rentrée, etc.)
        # ========================================
        for holiday in data.get('holidays', []):
            
            # Fêtes avec dates simples (Noël, Pâques, Tabaski, Aïd)
            if 'dates' in holiday:
                for year_str, date_str in holiday['dates'].items():
                    year = int(year_str)
                    if year not in years_to_load:
                        continue
                    
                    events.append({
                        'ds': pd.to_datetime(date_str),
                        'holiday': holiday['name'],
                        'lower_window': -holiday['impact'].get('pre_event_boost_days', 0),
                        'upper_window': holiday['impact'].get('duration_days', 1),
                        'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
                        'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
                    })
            
            # Fêtes avec périodes (Ramadan, Rentrée scolaire)
            elif 'periods' in holiday:
                for year_str, period in holiday['periods'].items():
                    year = int(year_str)
                    if year not in years_to_load:
                        continue
                    
                    start_date = pd.to_datetime(period['start'])
                    end_date = pd.to_datetime(period['end'])
                    
                    # Créer un événement pour chaque jour de la période
                    date_range = pd.date_range(start=start_date, end=end_date, freq='D')
                    for date in date_range:
                        events.append({
                            'ds': date,
                            'holiday': holiday['name'],
                            'lower_window': 0,
                            'upper_window': 0,
                            'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
                            'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
                        })
        
        # ========================================
        # 2. FÊTES NATIONALES (par pays)
        # ========================================
        national = data.get('national_holidays', {}).get(country_code, [])
        for holiday in national:
            month, day = holiday['date'].split('-')
            
            for year in years_to_load:
                events.append({
                    'ds': pd.to_datetime(f"{year}-{month}-{day}"),
                    'holiday': holiday['name'],
                    'lower_window': 0,
                    'upper_window': holiday['impact'].get('duration_days', 1),
                    'impact_sales': holiday['impact'].get('sales_multiplier', 1.0),
                    'impact_payments': holiday['impact'].get('payments_multiplier', 1.0)
                })
        
        # ========================================
        # 3. ÉVÉNEMENTS CLIMATIQUES (Saison des pluies)
        # ========================================
        climate = data.get('climate_events', {})
        for event_key, event_data in climate.items():
            if country_code in event_data.get('countries', []):
                for year in years_to_load:
                    for month in event_data.get('months', []):
                        # Ajouter tous les jours du mois
                        month_start = pd.to_datetime(f"{year}-{month:02d}-01")
                        month_end = month_start + pd.offsets.MonthEnd(0)
                        
                        date_range = pd.date_range(start=month_start, end=month_end, freq='D')
                        for date in date_range:
                            events.append({
                                'ds': date,
                                'holiday': event_data['name'],
                                'lower_window': 0,
                                'upper_window': 0,
                                'impact_sales': event_data['impact'].get('sales_multiplier', 1.0),
                                'impact_payments': event_data['impact'].get('payments_multiplier', 1.0)
                            })
        
        # Log succès
        print(f"✅ {len(events)} événements chargés depuis {json_path}", file=sys.stderr)
        
    except FileNotFoundError:
        print(f"⚠️ Fichier {json_path} introuvable", file=sys.stderr)
    except json.JSONDecodeError as e:
        print(f"⚠️ Erreur JSON : {str(e)}", file=sys.stderr)
    except Exception as e:
        print(f"⚠️ Erreur chargement fêtes : {str(e)}", file=sys.stderr)
    
    return events


# ============================================================================
# PRÉDICTION FACTURES (Logique métier intelligente)
# ============================================================================

def predict_customer_payments(unpaid_invoices: List[Dict], customer_stats: Dict) -> pd.DataFrame:
    """
    Calcule QUAND les factures seront réellement payées.
    
    Utilise :
    - Les stats clients (fiabilité, retard moyen) de NestJS
    - La date d'échéance ajustée selon l'historique du client
    
    Args:
        unpaid_invoices: Factures non payées
        customer_stats: Statistiques par client (de la BDD NestJS)
    
    Returns:
        DataFrame avec dates prévues et montants pondérés
    """
    payments = []
    
    for inv in unpaid_invoices:
        client_id = inv.get('clientId') or inv.get('client_id')
        stats = customer_stats.get(client_id, {})
        
        # Date ajustée = Date due + Retard moyen du client
        avg_delay = stats.get('averageDelayDays', 0) or stats.get('average_delay_days', 0)
        due_date = pd.to_datetime(inv.get('dueDate') or inv.get('due_date'))
        predicted_date = due_date + timedelta(days=int(avg_delay))
        
        # Probabilité de paiement (score de fiabilité du client)
        reliability = inv.get('probability', 0.8)
        if client_id and client_id in customer_stats:
            reliability = stats.get('reliabilityScore', 0.8) or stats.get('reliability_score', 0.8)
        
        # Montant pondéré par la probabilité
        # Si client paie 80% du temps, on compte 80% du montant
        weighted_amount = float(inv['amount']) * reliability
        
        payments.append({
            'ds': predicted_date,
            'amount': weighted_amount,
            'raw_amount': float(inv['amount']),
            'confidence': reliability,
            'client_id': client_id
        })
    
    return pd.DataFrame(payments) if payments else pd.DataFrame(columns=['ds', 'amount', 'confidence'])


# ============================================================================
# PRÉPARATION DES DONNÉES PROPHET
# ============================================================================

def prepare_prophet_data(historical_data: List[Dict], events: List[Dict]) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """
    Transforme les données historiques + événements pour Prophet.
    
    Args:
        historical_data: Transactions passées
        events: Fêtes chargées depuis JSON
    
    Returns:
        (df_train, holidays_df) pour Prophet
    """
    
    # Historique des transactions
    df = pd.DataFrame(historical_data)
    df = df.rename(columns={'date': 'ds', 'amount': 'y'})
    df['ds'] = pd.to_datetime(df['ds'])
    df = df.sort_values('ds').groupby('ds').sum(numeric_only=True).reset_index()
    
    # Événements (fêtes)
    holidays_df = pd.DataFrame(events) if events else pd.DataFrame()
    
    # Créer le régresseur 'sales_multiplier' (impact des fêtes sur les ventes)
    df['sales_multiplier'] = 1.0
    if not holidays_df.empty and 'impact_sales' in holidays_df.columns:
        for _, event in holidays_df.iterrows():
            mask = df['ds'] == event['ds']
            if mask.any():
                df.loc[mask, 'sales_multiplier'] = event['impact_sales']
    
    return df, holidays_df


# ============================================================================
# CALCUL DU SOLDE CUMULÉ (AVEC SÉCURITÉS ANTI-EXPLOSION)
# ============================================================================

def calculate_cashflow(
    model: Prophet,
    df_train: pd.DataFrame,
    current_balance: float,
    periods: int,
    predicted_invoices: pd.DataFrame,
    upcoming_expenses: List[Dict],
    holidays_df: pd.DataFrame
) -> List[Dict]:
    """
    🎯 CALCUL DES PRÉDICTIONS AVEC CUMUL CORRECT + SÉCURITÉS
    
    Nouveautés v2.1 :
    - Plafonnement des flux aberrants
    - Protection contre les explosions de prédictions
    
    Args:
        model: Modèle Prophet entraîné
        df_train: Données d'entraînement
        current_balance: Solde actuel
        periods: Nombre de jours à prédire
        predicted_invoices: Factures prévues
        upcoming_expenses: Dépenses à venir
        holidays_df: Événements/fêtes
    
    Returns:
        Liste de prédictions jour par jour
    """
    
    # 1. Prédiction Prophet (tendances de fond)
    future = model.make_future_dataframe(periods=periods, freq='D')
    
    # Ajouter le régresseur pour les dates futures
    future['sales_multiplier'] = 1.0
    if not holidays_df.empty and 'impact_sales' in holidays_df.columns:
        for _, event in holidays_df.iterrows():
            mask = future['ds'] == event['ds']
            if mask.any():
                future.loc[mask, 'sales_multiplier'] = event.get('impact_sales', 1.0)
    
    forecast = model.predict(future)
    predictions = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(periods)
    
    # 2. Préparer les dépenses futures
    expenses_df = pd.DataFrame(upcoming_expenses)
    if not expenses_df.empty:
        expenses_df['date'] = pd.to_datetime(expenses_df['date'])
    
    # 🛡️ CALCUL DES LIMITES DE SÉCURITÉ
    # Basées sur l'historique réel pour éviter les prédictions folles
    if len(df_train) > 0:
        historical_mean_flow = abs(df_train['y'].mean())
        historical_std_flow = df_train['y'].std()
        
        # Flux maximum autorisé = moyenne + 3 écarts-types
        # (99.7% des valeurs normales dans cette plage)
        max_allowed_flow = historical_mean_flow + (3 * historical_std_flow)
        
        print(f"🛡️ Limites de sécurité : flux max autorisé = ±{max_allowed_flow:,.0f} FCFA", file=sys.stderr)
    else:
        max_allowed_flow = float('inf')  # Pas de limite si pas d'historique
    
    # 3. BOUCLE DE CUMUL (LA CORRECTION MATHÉMATIQUE CRITIQUE)
    results = []
    
    # 🚀 INITIALISATION DES 3 CUMULS SÉPARÉS (ESSENTIEL !)
    cumul_mean = float(current_balance)
    cumul_pessimistic = float(current_balance)
    cumul_optimistic = float(current_balance)
    
    flux_plafonnes = 0  # Compteur de flux plafonnés
    
    for _, row in predictions.iterrows():
        date = row['ds']
        
        # A. Flux tendanciel (Prophet)
        trend_mean = float(row['yhat'])
        trend_lower = float(row['yhat_lower'])
        trend_upper = float(row['yhat_upper'])
        
        # B. Factures clients prévues ce jour
        invoices_today = predicted_invoices[predicted_invoices['ds'] == date] if not predicted_invoices.empty else pd.DataFrame()
        inv_amount = invoices_today['amount'].sum() if not invoices_today.empty else 0.0
        inv_amount_pessimistic = inv_amount * 0.9  # Pire cas : seulement 90% des factures
        
        # C. Dépenses du jour
        exp_amount = 0.0
        if not expenses_df.empty:
            exp_today = expenses_df[expenses_df['date'] == date]
            exp_amount = exp_today['amount'].sum() if not exp_today.empty else 0.0
        
        # D. Flux nets du jour
        net_mean = trend_mean + inv_amount - exp_amount
        net_lower = trend_lower + inv_amount_pessimistic - exp_amount
        net_upper = trend_upper + inv_amount - exp_amount
        
        # 🛡️ SÉCURITÉ : PLAFONNEMENT DES FLUX ABERRANTS
        # Si un flux dépasse la limite, on le ramène à une valeur réaliste
        if abs(net_mean) > max_allowed_flow:
            flux_plafonnes += 1
            
            # Conserver le signe (positif ou négatif) mais plafonner l'amplitude
            net_mean = max_allowed_flow if net_mean > 0 else -max_allowed_flow
            
            # Ajuster les bornes proportionnellement
            net_lower = net_mean * 0.8   # Pire cas = 80% du flux plafonné
            net_upper = net_mean * 1.2   # Meilleur cas = 120% du flux plafonné
        
        # E. 🎯 CUMUL CORRECT (PROPAGATION DE L'INCERTITUDE)
        # Chaque borne se cumule avec SA borne précédente, pas avec la moyenne !
        cumul_mean += net_mean
        cumul_pessimistic += net_lower      # ✅ Cumul du pire scénario
        cumul_optimistic += net_upper       # ✅ Cumul du meilleur scénario
        
        days_from_now = (date - pd.Timestamp.now()).days
        
        results.append({
            'date': date.strftime('%Y-%m-%d'),
            'days_from_now': days_from_now,
            'flow_trend': round(trend_mean, 2),
            'flow_invoices': round(inv_amount, 2),
            'flow_expenses': round(exp_amount, 2),
            'balance_mean': round(cumul_mean, 2),
            'balance_pessimistic': round(cumul_pessimistic, 2),
            'balance_optimistic': round(cumul_optimistic, 2),
            'uncertainty_range': round(cumul_optimistic - cumul_pessimistic, 2)
        })
    
    # Log si des flux ont été plafonnés
    if flux_plafonnes > 0:
        print(f"⚠️ {flux_plafonnes} flux aberrants ont été plafonnés", file=sys.stderr)
    
    return results


# ============================================================================
# ANALYSE & GÉNÉRATION D'ALERTES
# ============================================================================

def analyze_results(results: List[Dict], unpaid_invoices: List[Dict]) -> Dict:
    """
    Génère alertes et recommandations basées sur le solde PESSIMISTE.
    
    Args:
        results: Prédictions jour par jour
        unpaid_invoices: Factures impayées
    
    Returns:
        Dict avec 'alerts' et 'recommendations'
    """
    alerts = []
    recommendations = []
    
    safety_margin = CONFIG['safety_margin']
    min_balance = float('inf')
    first_danger_date = None
    
    # Analyser chaque jour
    for day in results:
        pessimistic = day['balance_pessimistic']
        
        if pessimistic < min_balance:
            min_balance = pessimistic
        
        # Alerte critique : déficit
        if pessimistic < 0 and not first_danger_date:
            first_danger_date = day['date']
            alerts.append({
                'severity': 'critical',
                'icon': '🔴',
                'date': day['date'],
                'days_until': day['days_from_now'],
                'balance': pessimistic,
                'message': f"DÉFICIT CRITIQUE : {abs(pessimistic):,.0f} FCFA le {day['date']}"
            })
        
        # Alerte warning : solde bas
        elif pessimistic < safety_margin and pessimistic >= 0:
            if not any(a['severity'] == 'warning' for a in alerts):
                alerts.append({
                    'severity': 'warning',
                    'icon': '⚠️',
                    'date': day['date'],
                    'days_until': day['days_from_now'],
                    'balance': pessimistic,
                    'message': f"Solde bas : {pessimistic:,.0f} FCFA prévu"
                })
    
    # Générer recommandations
    if first_danger_date and unpaid_invoices:
        top_invoices = sorted(unpaid_invoices, key=lambda x: x['amount'], reverse=True)[:3]
        total_recoverable = sum(inv['amount'] for inv in top_invoices)
        
        recommendations.append({
            'type': 'collection',
            'priority': 1,
            'title': 'Relances urgentes',
            'description': f"Contactez {len(top_invoices)} clients pour récupérer {total_recoverable:,.0f} FCFA",
            'action': f"Couvre le déficit prévu le {first_danger_date}",
            'invoices': [inv.get('id') for inv in top_invoices]
        })
    
    return {'alerts': alerts, 'recommendations': recommendations}


# ============================================================================
# MAIN (Point d'entrée du script)
# ============================================================================

def main():
    """
    Point d'entrée principal.
    
    Workflow :
    1. Lit JSON depuis stdin (envoyé par NestJS)
    2. Charge les fêtes depuis african_holidays.json
    3. Entraîne Prophet avec paramètres adaptatifs
    4. Calcule les prédictions avec sécurités
    5. Génère alertes
    6. Retourne JSON via stdout
    """
    try:
        # 1. Lire l'input JSON (envoyé par NestJS via stdin)
        input_str = sys.stdin.read()
        if not input_str:
            raise ValueError("Aucune donnée reçue via stdin")
        
        data = json.loads(input_str)
        
        # 2. Extraire les données
        history = data.get('historical_data', [])
        balance = float(data.get('current_balance', 0))
        unpaid = data.get('unpaid_invoices', [])
        expenses = data.get('upcoming_payments', [])
        customer_stats = data.get('customer_stats', {})
        country = data.get('country', 'CI')
        prediction_days = data.get('prediction_days', CONFIG['default_prediction_days'])
        
        # Validation minimale
        if len(history) < CONFIG['min_historical_days']:
            raise ValueError(f"Minimum {CONFIG['min_historical_days']} jours d'historique requis")
        
        # 3. Charger les fêtes depuis JSON (au lieu de BDD)
        events = load_african_holidays(country)
        
        # 4. Préparer les données
        df_train, holidays_df = prepare_prophet_data(history, events)
        predicted_invoices = predict_customer_payments(unpaid, customer_stats)
        
        # 🎯 PARAMÈTRES ADAPTATIFS SELON LA QUANTITÉ DE DONNÉES
        data_days = len(df_train)
        
        if data_days < 30:
            # Très peu de données : mode ultra-conservateur
            seasonality_mode = 'additive'
            yearly = False
            changepoint_scale = 0.001
            seasonality_scale = 0.01
            print(f"⚠️ Peu de données ({data_days}j) → Mode CONSERVATEUR activé", file=sys.stderr)
        elif data_days < 90:
            # Données moyennes : mode équilibré
            seasonality_mode = 'additive'
            yearly = False
            changepoint_scale = 0.01
            seasonality_scale = 0.1
            print(f"ℹ️ Données moyennes ({data_days}j) → Mode ÉQUILIBRÉ", file=sys.stderr)
        else:
            # Beaucoup de données : mode normal
            seasonality_mode = 'multiplicative'
            yearly = True
            changepoint_scale = 0.05
            seasonality_scale = 1.0
            print(f"✅ Beaucoup de données ({data_days}j) → Mode NORMAL", file=sys.stderr)
        
        # 5. Entraîner Prophet avec paramètres adaptatifs
        print("🤖 Entraînement du modèle Prophet...", file=sys.stderr)
        model = Prophet(
            interval_width=CONFIG['interval_width'],
            holidays=holidays_df if not holidays_df.empty else None,
            seasonality_mode=seasonality_mode,
            yearly_seasonality=yearly,
            weekly_seasonality=True,
            daily_seasonality=False,
            changepoint_prior_scale=changepoint_scale,
            seasonality_prior_scale=seasonality_scale,
        )
        
        # Ajouter le régresseur (impact des fêtes)
        model.add_regressor('sales_multiplier')
        model.fit(df_train)
        print("✅ Modèle entraîné avec sécurités anti-explosion", file=sys.stderr)
        
        # 6. Calculer les prédictions
        predictions = calculate_cashflow(
            model, df_train, balance,
            prediction_days,
            predicted_invoices, expenses, holidays_df
        )
        
        # 7. Analyser & générer alertes
        analysis = analyze_results(predictions, unpaid)
        
        # 8. Sortie JSON (vers NestJS)
        output = {
            'success': True,
            'predictions': predictions,
            'alerts': analysis['alerts'],
            'recommendations': analysis['recommendations'],
            'meta': {
                'events_used': len(events),
                'model_version': '2.1',
                'country': country,
                'interval_width': CONFIG['interval_width'],
                'data_days': data_days,
                'mode': 'conservateur' if data_days < 30 else ('équilibré' if data_days < 90 else 'normal')
            }
        }
        
        print(json.dumps(output, ensure_ascii=False))
    
    except ValueError as e:
        # Erreur de validation
        error_output = {
            'success': False,
            'error': f"Validation error: {str(e)}"
        }
        print(json.dumps(error_output, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
    
    except Exception as e:
        # Erreur inattendue
        import traceback
        error_output = {
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc()
        }
        print(json.dumps(error_output, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()