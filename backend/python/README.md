# 🚀 AfriBiz CFO Suite - Module de Prédiction de Trésorerie

## 📋 Vue d'ensemble

Ce module utilise l'Intelligence Artificielle (Prophet de Meta) pour prédire la trésorerie des PME africaines et recommander des actions concrètes.

### Fonctionnalités

✅ **Prédiction de trésorerie** à 7, 15 ou 30 jours  
✅ **Détection d'alertes** (déficit, solde faible)  
✅ **Recommandations intelligentes** (relances, négociations, crédit)  
✅ **Intégration factures impayées** (avec probabilité de paiement)  
✅ **Analyse de tendance** (croissance, stabilité, déclin)  
✅ **Paiements à venir** (obligations fixes vs flexibles)

---

## 🗂️ Structure des fichiers

```
backend/python/
├── predict.py          # 🎯 Script principal (9 étapes)
├── test_data.json      # 📊 Données de test
├── run_test.py         # 🧪 Script de test simple
├── requirements.txt    # 📦 Dépendances Python
└── README.md          # 📖 Cette documentation
```

---

## ⚙️ Installation

### 1. Créer l'environnement virtuel

```bash
cd backend/python
python -m venv venv

# Activer le venv
# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

### 2. Installer les dépendances

```bash
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
```

### 3. Vérifier l'installation

```bash
python -c "from prophet import Prophet; print('✅ Prophet fonctionne !')"
```

---

## 🧪 Tests

### Test rapide

```bash
python run_test.py
```

### Test manuel avec données personnalisées

```bash
python predict.py "$(cat test_data.json)"
```

### Exemple de sortie attendue

```json
{
  "success": true,
  "current_balance": 2500000,
  "predictions": [
    {
      "date": "2024-11-14",
      "predicted_flow": 180000,
      "cumulative_balance": 2680000,
      "days_from_now": 1
    }
  ],
  "alerts": [
    {
      "severity": "warning",
      "icon": "⚠️",
      "message": "Solde faible prévu le 25/11/2024",
      "days_until": 12
    }
  ],
  "recommendations": [
    {
      "priority": 1,
      "icon": "📞",
      "title": "URGENT : Relancer vos clients",
      "description": "Contactez immédiatement vos 3 plus gros clients..."
    }
  ],
  "trend": {
    "trend": "positive",
    "icon": "📈",
    "message": "Tendance positive : votre trésorerie s'améliore"
  }
}
```

---

## 📊 Format des données d'entrée

### Structure JSON attendue

```json
{
  "historical_data": [
    {
      "date": "2024-11-01",
      "amount": 500000,
      "type": "sale",
      "description": "Vente boutique"
    }
  ],
  "current_balance": 2500000,
  "prediction_days": 30,
  "unpaid_invoices": [
    {
      "invoice_id": "INV-001",
      "client_name": "Client ABC",
      "amount": 800000,
      "due_date": "2024-11-20",
      "probability": 0.85
    }
  ],
  "upcoming_payments": [
    {
      "payment_id": "PAY-001",
      "supplier_name": "Fournisseur XYZ",
      "amount": 600000,
      "due_date": "2024-11-25",
      "is_flexible": false
    }
  ]
}
```

### Champs obligatoires

| Champ | Type | Description | Obligatoire |
|-------|------|-------------|-------------|
| `historical_data` | Array | Historique des flux (min 14 jours) | ✅ |
| `current_balance` | Number | Solde bancaire actuel en GNF | ✅ |
| `prediction_days` | Number | Nombre de jours à prédire (défaut: 30) | ❌ |
| `unpaid_invoices` | Array | Factures impayées | ❌ |
| `upcoming_payments` | Array | Paiements à venir | ❌ |

---

## 🎯 Configuration

Les paramètres sont dans `predict.py` :

```python
CONFIG = {
    'min_historical_days': 14,          # Minimum requis
    'default_prediction_days': 30,      # Par défaut
    'critical_balance_threshold': 0,    # Seuil déficit
    'warning_balance_threshold': 500000, # Seuil alerte (500K)
    'low_balance_threshold': 1000000,   # Seuil bas (1M)
    'changepoint_prior_scale': 0.05,    # Sensibilité Prophet
    'interval_width': 0.80,             # Confiance 80%
}
```

### Ajuster la sensibilité

**Plus stable** (ignore petites variations) :
```python
'changepoint_prior_scale': 0.01
```

**Plus réactif** (suit chaque variation) :
```python
'changepoint_prior_scale': 0.1
```

---

## 🔗 Intégration avec NestJS

### Appeler depuis Node.js

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

async function predictCashFlow(data: any) {
  const inputJson = JSON.stringify(data);
  const pythonPath = 'backend/python/venv/bin/python'; // Ou venv\Scripts\python.exe sur Windows
  
  const { stdout, stderr } = await execPromise(
    `${pythonPath} backend/python/predict.py '${inputJson}'`
  );
  
  // Parser le dernier JSON de la sortie
  const lines = stdout.trim().split('\n');
  const jsonOutput = lines[lines.length - 1];
  
  return JSON.parse(jsonOutput);
}
```

### Exemple d'utilisation dans NestJS Service

```typescript
@Injectable()
export class PredictionsService {
  async generatePrediction(companyId: string, days: number) {
    // 1. Récupérer données historiques depuis DB
    const historical = await this.getHistoricalData(companyId);
    
    // 2. Récupérer solde actuel
    const balance = await this.getCurrentBalance(companyId);
    
    // 3. Récupérer factures impayées
    const invoices = await this.getUnpaidInvoices(companyId);
    
    // 4. Appeler Python
    const result = await predictCashFlow({
      historical_data: historical,
      current_balance: balance,
      prediction_days: days,
      unpaid_invoices: invoices
    });
    
    // 5. Sauvegarder prédiction en DB
    await this.savePrediction(companyId, result);
    
    return result;
  }
}
```

---

## 🐳 Docker (Optionnel)

### Dockerfile

```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "predict.py"]
```

### docker-compose.yml

```yaml
services:
  python-predictor:
    build: ./backend/python
    volumes:
      - ./backend/python:/app
    environment:
      - PYTHONUNBUFFERED=1
```

---

## 🚨 Gestion des erreurs

Le script retourne toujours un JSON :

### Succès
```json
{
  "success": true,
  "predictions": [...],
  "alerts": [...],
  "recommendations": [...]
}
```

### Erreur
```json
{
  "success": false,
  "error": "Message d'erreur détaillé",
  "error_type": "ValueError",
  "timestamp": "2024-11-20T15:30:00"
}
```

### Erreurs courantes

| Erreur | Cause | Solution |
|--------|-------|----------|
| `Aucune donnée historique` | `historical_data` vide | Fournir au moins 14 jours |
| `Minimum 14 jours requis` | Pas assez d'historique | Attendre plus de données |
| `Cannot import 'prophet'` | Prophet pas installé | `pip install prophet` |

---

## 📈 Performance

### Benchmarks

- **Entraînement** : ~2-5 secondes pour 30 jours d'historique
- **Prédiction** : ~1-2 secondes pour 30 jours futurs
- **Total** : ~3-7 secondes pour une requête complète

### Optimisations possibles

1. **Cache du modèle** (si mêmes données)
2. **Prédictions pré-calculées** (batch nocturne)
3. **Redis** pour stocker prédictions récentes

---

## 🎓 Concepts Prophet

### Comment ça marche ?

Prophet décompose les données en :

1. **Tendance** (T) : Direction générale (croissance/déclin)
2. **Saisonnalité** (S) : Patterns répétitifs (hebdo/annuel)
3. **Événements** (E) : Jours spéciaux (fêtes, promotions)
4. **Bruit** (R) : Variations aléatoires

**Formule** : `y = T + S + E + R`

### Intervalles de confiance

- `yhat` : Prédiction centrale (50% de chance)
- `yhat_lower` : Scénario pessimiste (10e percentile)
- `yhat_upper` : Scénario optimiste (90e percentile)

**Exemple** :
```
yhat = 1,000,000 GNF
yhat_lower = 800,000 GNF
yhat_upper = 1,200,000 GNF
```
→ "80% de chances d'avoir entre 800K et 1.2M"

---

## 🔧 Développement

### Ajouter une nouvelle recommandation

Dans `generate_recommendations()` :

```python
recommendations.append({
    'priority': 5,
    'type': 'custom',
    'icon': '💡',
    'title': 'Titre de la recommandation',
    'description': 'Description détaillée',
    'impact': 'Impact attendu',
    'actions': ['Action 1', 'Action 2']
})
```

### Ajouter un nouveau type d'alerte

Dans `detect_alerts()` :

```python
if condition:
    alerts.append({
        'severity': 'info',  # ou 'warning', 'critical'
        'icon': 'ℹ️',
        'priority': 3,
        'message': 'Message de l'alerte'
    })
```

---

## 📞 Support

**Questions ?** Ouvre un ticket dans le repo ou contacte l'équipe AfriBiz.

---

## 📝 TODO / Améliorations futures

- [ ] Support multi-devises (GNF, FCFA, USD)
- [ ] Intégration Mobile Money (MTN, Orange, Wave)
- [ ] Prédictions par catégorie (ventes, dépenses)
- [ ] Export PDF des rapports
- [ ] Notifications email/SMS pour alertes critiques
- [ ] Dashboard web interactif
- [ ] API REST dédiée
- [ ] Tests unitaires complets

---

## 📜 Licence

Propriétaire - AfriBiz CFO Suite © 2024