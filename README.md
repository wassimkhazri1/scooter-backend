# 🛴 TrottiGo — Backend (API REST)

API REST de l'application de location de trottinettes électriques **TrottiGo**.
Elle gère l'authentification (JWT), le parc de trottinettes, les réservations, les locations, le calcul du coût et les paiements.

**Stack :** Node.js · Express · Sequelize · MySQL · JWT · bcrypt

---

## 📋 Prérequis

| Outil   | Version minimale |
| ------- | ---------------- |
| Node.js | 18 ou plus       |
| npm     | 9 ou plus        |
| MySQL   | 8 ou plus        |
| Git     | —                |

Vérification :

```bash
node --version
npm --version
mysql --version
```

---

## 🚀 Installation et démarrage

### 1. Récupérer le projet

```bash
git clone https://github.com/wassimkhazri1/scooter-backend.git
cd scooter-backend
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Créer la base de données

Créez une base MySQL dont le nom est **identique à `DB_NAME` du fichier `.env`** (ici `scooter_rental`).
Dans MySQL Workbench ou en ligne de commande :

```sql
CREATE DATABASE scooter_rental CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> Seule la base est à créer à la main : **les tables sont créées automatiquement** par le script `seed` (étape 5).

### 4. Configurer le fichier `.env`

Créez un fichier `.env` à la racine du projet :

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=scooter_rental
DB_USER=root
DB_PASSWORD=votre_mot_de_passe_mysql
JWT_SECRET=une_cle_secrete_longue_et_aleatoire
JWT_EXPIRES_IN=24h
```

Adaptez `DB_USER` et `DB_PASSWORD` à votre installation MySQL.

> ⚠️ Ne publiez jamais le fichier `.env` sur Git (il doit figurer dans le `.gitignore`).

### 5. Créer les tables et insérer les données de test

```bash
npm run seed
```

Cette commande exécute le fichier `src/utils/seed.js`. Si le script n'existe pas encore, ajoutez-le dans la section `scripts` du `package.json` :

```json
"scripts": {
  "start": "node server.js",
  "seed": "node src/utils/seed.js"
}
```

(Équivalent sans script npm : `node src/utils/seed.js`.)

Le script :

1. **crée toutes les tables** à partir des modèles Sequelize (`utilisateur`, `trottinette`, `reservation`, `location`, `paiement`, `tarif`) ;
2. insère **2 utilisateurs de test** ;
3. insère **5 trottinettes de test** à Tunis ;
4. insère le **tarif** par défaut.

> ⚠️ **Attention :** le seed utilise `sync({ force: true })`. Il **supprime puis recrée toutes les tables** : toutes les données existantes sont perdues. À n'utiliser qu'en développement, jamais en production.

À la fin, la console affiche :

```text
✅ Données insérées avec succès !

🔑 Comptes de test :
  Admin    : admin@scooter.tn / admin123
  Client   : wassim@example.com / 123456
```

### 6. Lancer le serveur

```bash
npm start
```

Sortie attendue :

```text
📦 Base de données synchronisée
🚀 Serveur lancé sur http://0.0.0.0:3000
```

Test rapide : ouvrez [http://localhost:3000/](http://localhost:3000/) dans un navigateur. Vous devez voir :

```json
{ "message": "🛴 API Scooter Rental - OK" }
```

---

## 🔑 Données de test créées par le seed

### Comptes

| Rôle           | Email                | Mot de passe |
| -------------- | -------------------- | ------------ |
| Administrateur | `admin@scooter.tn`   | `admin123`   |
| Client         | `wassim@example.com` | `123456`     |

### Trottinettes

5 trottinettes au statut `disponible`, numérotées `TROT-1000` à `TROT-1004`, réparties à Tunis (centre-ville, avenue Habib Bourguiba, La Marsa, Carthage, Sidi Bou Said). Le niveau de batterie est aléatoire, entre 60 % et 99 %.

### Tarif

| Élément                | Valeur       |
| ---------------------- | ------------ |
| Prix de déverrouillage | 1,000 DT     |
| Prix par minute        | 0,300 DT/min |

Exemple : une course de 8 minutes coûte 1,0 + 8 × 0,3 = **3,4 DT**.

---

## 🧪 Tester l'API

### Avec Postman

`POST http://localhost:3000/auth/login` — Body → raw → JSON :

```json
{
  "email": "wassim@example.com",
  "mot_de_passe": "123456"
}
```

Réponse attendue (`200 OK`) : un objet `{ token, user }`.

### Avec curl

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"wassim@example.com","mot_de_passe":"123456"}'
```

### Appeler une route protégée

Copiez le `token` reçu et envoyez-le dans l'en-tête `Authorization` :

```bash
curl http://localhost:3000/scooters \
  -H "Authorization: Bearer VOTRE_TOKEN"
```

---

## 📡 Endpoints principaux

| Méthode | URL                          | Auth | Description                     |
| ------- | ---------------------------- | ---- | ------------------------------- |
| POST    | `/auth/register`             | Non  | Inscription                     |
| POST    | `/auth/login`                | Non  | Connexion (retourne le JWT)     |
| GET     | `/auth/me`                   | Oui  | Profil de l'utilisateur         |
| GET     | `/scooters`                  | Oui  | Liste des trottinettes          |
| GET     | `/scooters/disponibles`      | —    | Trottinettes disponibles        |
| POST    | `/reservations`              | Oui  | Créer une réservation           |
| GET     | `/reservations/mes-reservations` | Oui | Mes réservations            |
| PATCH   | `/reservations/:id/annuler`  | Oui  | Annuler une réservation         |
| POST    | `/reservations/:id/demarrer` | Oui  | Démarrer la location            |
| POST    | `/reservations/:id/terminer` | Oui  | Terminer la location (coût)     |
| POST    | `/payments`                  | Oui  | Créer un paiement               |
| GET     | `/payments/historique`       | Oui  | Historique des paiements        |

Les routes marquées « Oui » exigent l'en-tête `Authorization: Bearer <token>`.

---

## 📁 Structure du projet

```text
scooter-backend/
├── .env
├── package.json
├── server.js              # Point d'entrée (Express, CORS, routes)
└── src/
    ├── config/db.js       # Connexion Sequelize / MySQL
    ├── middleware/auth.js # Vérification du JWT
    ├── models/            # Utilisateur, Trottinette, Reservation, Location, Paiement, Tarif
    ├── routes/            # auth, scooters, reservations, payments, utilisateurs, locations
    └── utils/seed.js      # Création des tables + données de test
```

---

## 🛠️ Dépannage

| Message d'erreur                          | Cause probable et solution                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `Unknown database 'scooter_rental'`       | La base n'existe pas : exécutez l'étape 3, ou corrigez `DB_NAME` dans `.env`.              |
| `Access denied for user ...`              | `DB_USER` ou `DB_PASSWORD` incorrect dans `.env`.                                          |
| `ECONNREFUSED 127.0.0.1:3306`             | Le serveur MySQL n'est pas démarré, ou `DB_HOST` / `DB_PORT` sont incorrects.              |
| `Missing script: "seed"`                  | Ajoutez le script `seed` dans le `package.json` (voir l'étape 5).                          |
| `Cannot find module ...`                  | Les dépendances ne sont pas installées : exécutez `npm install`.                           |
| `EADDRINUSE: address already in use`      | Le port 3000 est déjà utilisé : changez `PORT` dans `.env` ou arrêtez l'autre processus.   |
| `401 Unauthorized` sur une route protégée | Jeton manquant ou expiré : reconnectez-vous et envoyez `Authorization: Bearer <token>`.    |

---

## 📱 Application mobile

Le client mobile (React Native / Expo) est dans un dépôt séparé :
[scooter-app](https://github.com/wassimkhazri1/scooter-app.git).
Sur un téléphone physique, remplacez `localhost` par l'adresse IP de votre PC dans `API_URL` (fichier `src/api/client.js`).

---

## 👥 Projet

Projet de fin d'études — ISET Jendouba, 3ème année DSI (2026-2027).
