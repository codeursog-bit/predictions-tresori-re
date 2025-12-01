
"""
Script de test pour le module de prédiction
Usage: python run_test.py
"""

import json
import subprocess
import sys
import io

# Forcer stdout et stderr en UTF-8 (évite UnicodeEncodeError sur Windows)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

def run_prediction():
    """
    Lance predict.py avec test_data.json
    """
    print("\n" + "="*70)
    print("🧪 TEST DU MODULE DE PRÉDICTION AFRIBIZ CFO SUITE")
    print("="*70 + "\n")
    
    # Charger données de test
    try:
        with open('test_data.json', 'r', encoding='utf-8') as f:
            test_data = json.load(f)
        
        print("✅ Données de test chargées")
        print(f"   📊 {len(test_data['historical_data'])} jours d'historique")
        print(f"   💰 Solde actuel : {test_data['current_balance']:,.0f} GNF")
        print(f"   📋 {len(test_data['unpaid_invoices'])} factures impayées")
        print(f"   💸 {len(test_data['upcoming_payments'])} paiements à venir")
        print()
        
    except FileNotFoundError:
        print("❌ Erreur : test_data.json introuvable")
        print("   Assurez-vous que test_data.json est dans le même dossier")
        sys.exit(1)
    
    # Lancer predict.py
    try:
        result = subprocess.run(
            [sys.executable, 'predict.py'],  # Utilise le Python du venv actuel
            input=json.dumps(test_data),
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        
        # Afficher sortie
        if result.stdout:
            print(result.stdout)
        
        # Afficher erreurs éventuelles
        if result.stderr:
            print("⚠️ Warnings:")
            print(result.stderr)
        
        # Parser résultat JSON
        try:
            # Extraire la dernière ligne JSON
            lines = result.stdout.strip().split('\n')
            json_output = None
            
            for line in reversed(lines):
                if line.strip().startswith('{'):
                    json_output = line
                    break
            
            if json_output:
                output = json.loads(json_output)
                
                if output['success']:
                    print("\n" + "="*70)
                    print("📊 RÉSUMÉ DES RÉSULTATS")
                    print("="*70)
                    
                    # Alertes
                    print(f"\n🚨 ALERTES : {len(output['alerts'])}")
                    for alert in output['alerts'][:3]:
                        print(f"   {alert['icon']} {alert['message']}")
                    
                    # Recommandations
                    print(f"\n💡 RECOMMANDATIONS : {len(output['recommendations'])}")
                    for reco in output['recommendations'][:3]:
                        print(f"   {reco['icon']} {reco['title']}")
                        print(f"      → {reco['description']}")
                    
                    # Tendance
                    trend = output['trend']
                    print(f"\n{trend['icon']} TENDANCE : {trend['message']}")
                    
                    print("\n" + "="*70)
                    print("✅ TEST RÉUSSI !")
                    print("="*70 + "\n")
                else:
                    print(f"\n❌ Erreur : {output.get('error', 'Erreur inconnue')}")
        
        except json.JSONDecodeError:
            print("⚠️ Impossible de parser le JSON de sortie")
            print("Sortie brute :")
            print(result.stdout)
        
    except Exception as e:
        print(f"❌ Erreur lors de l'exécution : {e}")
        sys.exit(1)


if __name__ == '__main__':
    run_prediction()