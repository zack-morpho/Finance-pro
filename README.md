# Application Mobile de Gestion des Salaires et Dépenses

Application React Native & Expo pour gérer vos salaires mensuels et dépenses personnelles.

## 🚀 Démarrage rapide

### Installation
```bash
cd salary-expense-app
npm install
```

### Lancement
```bash
# Démarrer le serveur de développement
npm start

# Ou directement sur Android
npm run android

# Ou directement sur iOS (macOS uniquement)
npm run ios
```

### Utilisation avec Expo Go
1. Installez l'application **Expo Go** sur votre téléphone
2. Lancez `npm start`
3. Scannez le QR code avec Expo Go

## 📱 Fonctionnalités

- ✅ **Authentification** - Inscription et connexion sécurisées
- 💰 **Gestion des salaires** - Calcul automatique du salaire net (brut + primes - déductions)
- 💸 **Gestion des dépenses** - Suivi par catégories (WiFi, électricité, eau, transport, etc.)
- 📊 **Tableau de bord** - Résumé mensuel avec statistiques
- 👤 **Profil utilisateur** - Gestion des informations personnelles
- 💾 **Base de données SQLite** - Stockage local sécurisé

## 🏗️ Structure du projet

```
salary-expense-app/
├── app/              # Écrans (Expo Router)
├── components/       # Composants réutilisables
├── services/         # Logique métier et base de données
├── types/            # Définitions TypeScript
└── constants/        # Constantes (couleurs, catégories)
```

## 🛠️ Technologies

- React Native 0.81.5
- Expo ~54.0
- TypeScript ~5.9
- Expo Router (navigation)
- Expo SQLite (base de données)
- AsyncStorage (stockage local)

## 📝 Guide d'utilisation

1. **Première connexion** : Créez un compte via l'onglet "Inscription"
2. **Ajouter un salaire** : Onglet "Salaires" → Remplir le formulaire
3. **Ajouter des dépenses** : Onglet "Dépenses" → Bouton "+" → Sélectionner catégorie
4. **Consulter le résumé** : Onglet "Tableau de bord"

## 📄 Licence

Projet développé dans le cadre du module Développement Mobile avec React Native.
