# 🗄️ Guide pour Visualiser la Base de Données SQLite

## 📍 Localisation de la base de données

La base de données `salary_expense.db` est stockée localement sur l'appareil:

### Sur Android (Expo Go)
```
/data/data/host.exp.exponent/files/SQLite/salary_expense.db
```

### Sur iOS (Expo Go)
```
~/Library/Developer/CoreSimulator/Devices/[DEVICE_ID]/data/Containers/Data/Application/[APP_ID]/Library/LocalDatabase/salary_expense.db
```

### Sur Web (navigateur)
La base de données est stockée dans IndexedDB du navigateur.

## 🔧 Méthodes pour visualiser la base de données

### Méthode 1: Ajouter un écran de visualisation dans l'app ⭐ (Recommandé)

1. **Copiez le fichier** `scripts/db-viewer.ts` dans `app/(tabs)/`
2. **Ajoutez un nouvel onglet** dans `app/(tabs)/_layout.tsx`:

```typescript
<Tabs.Screen
  name="db-viewer"
  options={{
    title: 'Database',
    tabBarIcon: ({ color }) => <Ionicons name="database" size={24} color={color} />,
  }}
/>
```

3. **Lancez l'app** et accédez à l'onglet Database

### Méthode 2: Utiliser les logs console 📝

Ajoutez cette fonction dans n'importe quel écran pour afficher les données:

```typescript
import { databaseService } from '../services/database.service';

// Afficher tous les utilisateurs
const users = await databaseService.getAllAsync('SELECT * FROM users');
console.log('Users:', users);

// Afficher toutes les dépenses
const expenses = await databaseService.getAllAsync('SELECT * FROM expenses');
console.log('Expenses:', expenses);

// Afficher tous les salaires
const salaries = await databaseService.getAllAsync('SELECT * FROM salaries');
console.log('Salaries:', salaries);

// Afficher toutes les catégories
const categories = await databaseService.getAllAsync('SELECT * FROM categories');
console.log('Categories:', categories);
```

### Méthode 3: DB Browser for SQLite (pour fichier exporté) 💻

1. **Installez DB Browser for SQLite**:
   - Téléchargez depuis [https://sqlitebrowser.org/](https://sqlitebrowser.org/)

2. **Exportez la base de données** depuis l'app:
   - Utilisez le script `scripts/export-db.js`
   - Ou utilisez `adb pull` pour Android

3. **Ouvrez le fichier** dans DB Browser for SQLite

### Méthode 4: Commande ADB (Android uniquement) 📱

Si vous utilisez un émulateur Android:

```bash
# Trouver le package Expo Go
adb shell pm list packages | grep expo

# Accéder à la base de données
adb shell
cd /data/data/host.exp.exponent/files/SQLite/
sqlite3 salary_expense.db

# Commandes SQLite utiles:
.tables                    # Lister toutes les tables
.schema users             # Voir la structure de la table users
SELECT * FROM users;      # Afficher tous les utilisateurs
SELECT * FROM expenses;   # Afficher toutes les dépenses
.exit                     # Quitter
```

### Méthode 5: Chrome DevTools (Web uniquement) 🌐

Si vous testez sur web (après avoir appuyé sur `w`):

1. Ouvrez Chrome DevTools (F12)
2. Allez dans **Application** → **Storage** → **IndexedDB**
3. Cherchez la base de données Expo/SQLite
4. Explorez les tables et données

## 📊 Structure de la base de données

### Table: `users`
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  fullName TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `categories`
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL
);
```

### Table: `salaries`
```sql
CREATE TABLE salaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  month TEXT NOT NULL,
  grossSalary REAL NOT NULL,
  primes REAL DEFAULT 0,
  deductions REAL DEFAULT 0,
  netSalary REAL NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  UNIQUE(userId, month)
);
```

### Table: `expenses`
```sql
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  categoryId INTEGER NOT NULL,
  amount REAL NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (categoryId) REFERENCES categories(id)
);
```

## 🔍 Requêtes SQL utiles

```sql
-- Voir tous les utilisateurs
SELECT * FROM users;

-- Voir toutes les catégories
SELECT * FROM categories;

-- Voir les dépenses avec leur catégorie
SELECT e.*, c.name as categoryName 
FROM expenses e 
JOIN categories c ON e.categoryId = c.id;

-- Voir les dépenses d'un mois spécifique
SELECT * FROM expenses 
WHERE strftime('%Y-%m', date) = '2025-12';

-- Calculer le total des dépenses par catégorie
SELECT c.name, SUM(e.amount) as total
FROM expenses e
JOIN categories c ON e.categoryId = c.id
GROUP BY c.name;

-- Voir le solde mensuel (salaire - dépenses)
SELECT 
  s.month,
  s.netSalary,
  COALESCE(SUM(e.amount), 0) as totalExpenses,
  s.netSalary - COALESCE(SUM(e.amount), 0) as balance
FROM salaries s
LEFT JOIN expenses e ON s.userId = e.userId 
  AND strftime('%Y-%m', e.date) = s.month
GROUP BY s.month;
```

## 💡 Conseils

- **Développement**: Utilisez la Méthode 1 (écran dans l'app) pour un accès rapide
- **Débogage**: Utilisez les logs console (Méthode 2)
- **Analyse approfondie**: Exportez et utilisez DB Browser (Méthode 3)
- **Production**: Ne laissez pas l'écran de visualisation accessible aux utilisateurs finaux
