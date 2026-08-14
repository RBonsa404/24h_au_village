# Tutoriel complet — XAMPP + MySQL + phpMyAdmin + `.env`

Guide **100 % pas à pas** pour Windows : installer XAMPP, démarrer MySQL, créer la base dans phpMyAdmin, remplir le fichier `.env`, puis lancer le projet **24H AU VILLAGE**.

**Temps estimé** : 20 à 40 minutes (première fois).

---

## Vue d’ensemble

```
1. Installer XAMPP
2. Démarrer MySQL dans XAMPP
3. Ouvrir phpMyAdmin
4. Créer la base 24h_au_village
5. Remplir le fichier .env (DATABASE_URL + secrets)
6. npm install → db:deploy → db:seed → dev
7. Ouvrir http://localhost:3000
```

---

# PARTIE 1 — Installer XAMPP

## Étape 1.1 — Télécharger XAMPP

1. Ouvrir le navigateur
2. Aller sur : **https://www.apachefriends.org/**
3. Cliquer **Download** (version Windows)
4. Choisir la version avec **PHP 8.x** et **MySQL/MariaDB** (la version par défaut convient)

## Étape 1.2 — Installer

1. Lancer le fichier téléchargé (`xampp-windows-x64-...-installer.exe`)
2. Si Windows affiche un avertissement → **Plus d’infos** → **Exécuter quand même**
3. Composants à garder cochés :
   - **Apache** (optionnel pour ce projet, mais utile pour phpMyAdmin)
   - **MySQL** (obligatoire)
   - **phpMyAdmin** (obligatoire)
4. Dossier d’installation par défaut : `C:\xampp` → **Next** jusqu’à la fin
5. À la fin : ne pas cocher « Start Control Panel » si vous préférez le lancer vous-même

## Étape 1.3 — Premier lancement du panneau XAMPP

1. Menu Démarrer → chercher **XAMPP Control Panel**
2. Clic droit → **Exécuter en tant qu’administrateur** (recommandé la première fois)
3. La fenêtre **XAMPP Control Panel v3.x** s’ouvre

Vous verrez des lignes : **Apache**, **MySQL**, **FileZilla**, etc.

---

# PARTIE 2 — Démarrer MySQL

## Étape 2.1 — Démarrer le service MySQL

Dans **XAMPP Control Panel** :

1. Trouver la ligne **MySQL**
2. Cliquer le bouton **Start**

### Résultat attendu

| Avant | Après |
|--------|--------|
| Fond gris, bouton **Start** | Fond **vert**, bouton **Stop** |
| Port vide ou — | **Port(s) : 3306** |

Si le fond devient vert → **MySQL tourne**. C’est bon.

## Étape 2.2 — (Optionnel) Démarrer Apache

Pour phpMyAdmin via le bouton **Admin** de XAMPP, Apache peut être nécessaire :

1. Ligne **Apache** → clic **Start**
2. Fond vert, port **80** ou **443**

> Si Apache ne démarre pas (port 80 occupé par Skype, IIS, etc.), vous pourrez quand même ouvrir phpMyAdmin via l’URL directe (partie 3).

## Étape 2.3 — Problème : MySQL ne démarre pas

| Message / symptôme | Solution |
|--------------------|----------|
| Port 3306 already in use | Un autre MySQL tourne déjà. Arrêter l’autre service ou changer le port dans `C:\xampp\mysql\bin\my.ini` (avancé) |
| MySQL shutdown unexpectedly | Ouvrir **Logs** à droite de MySQL dans XAMPP, lire la dernière ligne d’erreur |
| Antivirus bloque | Autoriser `mysqld.exe` dans `C:\xampp\mysql\bin\` |

Tant que MySQL n’est **pas vert**, la suite ne fonctionnera pas.

---

# PARTIE 3 — Ouvrir phpMyAdmin

## Méthode A — Depuis XAMPP (la plus simple)

1. MySQL doit être **vert** (démarré)
2. Sur la ligne **MySQL**, cliquer le bouton **Admin**
3. Le navigateur s’ouvre sur phpMyAdmin

## Méthode B — URL directe

Si Apache est démarré, ouvrir dans le navigateur :

```
http://localhost/phpmyadmin
```

## Étape 3.1 — Écran de connexion phpMyAdmin

Sur une installation XAMPP **par défaut** :

| Champ | Valeur |
|--------|--------|
| Utilisateur | `root` |
| Mot de passe | *(laisser vide)* |

- Si pas d’écran de login → vous êtes déjà connecté en `root`
- Langue : français si proposé

Vous devez voir le **panneau de gauche** avec des bases comme `information_schema`, `mysql`, `phpmyadmin`, `test`.

---

# PARTIE 4 — Créer la base de données

## Étape 4.1 — Onglet « Bases de données »

1. En haut de phpMyAdmin, cliquer **Bases de données** (ou **Databases**)
2. Section **Créer une base de données**

## Étape 4.2 — Remplir le formulaire

| Champ | Valeur exacte |
|--------|----------------|
| Nom de la base | `24h_au_village` |
| Interclassement | `utf8mb4_unicode_ci` |

1. Taper : `24h_au_village` (tout en minuscules, avec underscores)
2. Dans la liste déroulante interclassement, choisir **`utf8mb4_unicode_ci`**
3. Cliquer **Créer**

## Étape 4.3 — Vérification

Dans le **panneau gauche**, vous devez voir :

```
24h_au_village
```

Cliquer dessus : à droite, message du type « Aucune table n’a été trouvée » → **normal** pour l’instant. Les tables seront créées par le projet avec `npm run db:deploy`.

---

# PARTIE 5 — Remplir le fichier `.env`

## Étape 5.1 — Où est le fichier ?

Dans le dossier du projet :

```
C:\Users\rachi\Desktop\24H_AU_VILLAGE\.env
```

Si le fichier **n’existe pas** :

**PowerShell** (dans le dossier du projet) :

```powershell
cd C:\Users\rachi\Desktop\24H_AU_VILLAGE
Copy-Item .env.example .env
```

## Étape 5.2 — Comprendre `DATABASE_URL`

Format obligatoire (Prisma 7) :

```
mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/NOM_BASE
```

### Pour XAMPP par défaut (root SANS mot de passe)

C’est le cas le plus fréquent :

```env
DATABASE_URL="mysql://root@localhost:3306/24h_au_village"
```

**Attention** : pas de `:motdepasse` entre `root` et `@`.

### Si vous avez défini un mot de passe root

Exemple mot de passe `monsecret` :

```env
DATABASE_URL="mysql://root:monsecret@localhost:3306/24h_au_village"
```

## Étape 5.3 — Fichier `.env` complet à copier-coller (XAMPP standard)

Ouvrir `.env` dans Cursor/Notepad et **remplacer tout le contenu** par :

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# XAMPP — root sans mot de passe, base 24h_au_village
DATABASE_URL="mysql://root@localhost:3306/24h_au_village"

# Auth admin (valeurs de dev — à changer en production)
NEXTAUTH_SECRET="dev-secret-local-32-caracteres-minimum-ok"
NEXTAUTH_URL=http://localhost:3000

# Paiement simulé
PAYMENT_PROVIDER=mock

# Signature billets QR (dev)
TICKET_HMAC_SECRET="dev-hmac-secret-local-changez-moi-32"

# Limites
RATE_LIMIT_CHECKOUT=10
RATE_LIMIT_LOGIN=10

# Stockage PDF
STORAGE_PATH=storage
```

Enregistrer le fichier (**Ctrl + S**).

## Étape 5.4 — Tableau de toutes les variables (explication)

| Variable | Valeur en local | À quoi ça sert |
|----------|-----------------|----------------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | URL du site dans le navigateur |
| `NODE_ENV` | `development` | Mode développement |
| `DATABASE_URL` | voir ci-dessus | Connexion MySQL XAMPP |
| `NEXTAUTH_SECRET` | chaîne longue aléatoire | Sessions admin (ne pas laisser vide) |
| `NEXTAUTH_URL` | `http://localhost:3000` | Doit être **identique** à l’URL du navigateur |
| `PAYMENT_PROVIDER` | `mock` | Paiement simulé pour les tests |
| `TICKET_HMAC_SECRET` | chaîne longue | Sécurité des QR billets (ne pas laisser vide) |
| `RATE_LIMIT_CHECKOUT` | `10` | Limite anti-spam checkout |
| `RATE_LIMIT_LOGIN` | `10` | Limite tentatives login admin |
| `STORAGE_PATH` | `storage` | Dossier des PDF générés |

> `NEXTAUTH_SECRET` et `TICKET_HMAC_SECRET` ne doivent **pas** rester vides, sinon l’app peut planter à la connexion ou à la génération de billets.

---

# PARTIE 6 — Lancer le projet (terminal)

## Étape 6.1 — Ouvrir PowerShell dans le projet

1. Explorateur Windows → `C:\Users\rachi\Desktop\24H_AU_VILLAGE`
2. Clic dans la barre d’adresse → taper `powershell` → Entrée  
   **ou** dans Cursor : terminal intégré

## Étape 6.2 — Vérifier Node.js

```powershell
node -v
npm -v
```

Si erreur « node n’est pas reconnu » → installer Node.js LTS depuis https://nodejs.org puis redémarrer le terminal.

## Étape 6.3 — Installer les paquets (1ère fois)

```powershell
cd C:\Users\rachi\Desktop\24H_AU_VILLAGE
npm install
```

Attendre la fin (1 à 3 min).

## Étape 6.4 — Créer les tables dans MySQL

**MySQL doit être vert dans XAMPP** avant cette commande :

```powershell
npm run db:deploy
```

Succès : pas de message d’erreur rouge.

Vérification dans phpMyAdmin :

1. Rafraîchir le panneau gauche
2. Cliquer `24h_au_village`
3. Vous devez voir **beaucoup de tables** (`orders`, `users`, `ticket_types`, etc.)

## Étape 6.5 — Charger les données de démo

```powershell
npm run db:seed
```

Succès : affichage `🌱 Seed 24H AU VILLAGE...` sans erreur.

Dans phpMyAdmin → table `users` → **Parcourir** : 4 comptes admin.

## Étape 6.6 — Démarrer le site

```powershell
npm run dev
```

Attendre :

```
✓ Ready
- Local: http://localhost:3000
```

Ouvrir : **http://localhost:3000**

---

# PARTIE 7 — Vérifier que tout marche

## Test 1 — Santé base de données

Navigateur :

```
http://localhost:3000/api/health
```

Réponse attendue :

```json
{
  "status": "ok",
  "db": "connected",
  ...
}
```

Si `"db": "error"` → reprendre PARTIE 2 (MySQL démarré ?) et PARTIE 5 (`DATABASE_URL`).

## Test 2 — Site public

| URL | Attendu |
|-----|---------|
| http://localhost:3000 | Page d’accueil |
| http://localhost:3000/billetterie | Liste des billets |
| http://localhost:3000/admin/login | Formulaire admin |

## Test 3 — Connexion admin

| Email | Mot de passe |
|-------|----------------|
| `finance@24hauvillage.bf` | `ChangeMe2026!` |

Super Admin (`admin@24hauvillage.bf`) demande aussi un **code 2FA** — voir tutoriel principal.

---

# PARTIE 8 — Ordre de démarrage à chaque session

Chaque fois que vous voulez tester le projet :

```
1. Ouvrir XAMPP Control Panel
2. Start → MySQL (vert)
3. (Optionnel) Start → Apache si vous utilisez phpMyAdmin via XAMPP
4. PowerShell dans le projet :
   cd C:\Users\rachi\Desktop\24H_AU_VILLAGE
   npm run dev
5. Navigateur → http://localhost:3000
```

Vous n’avez **pas** besoin de refaire `npm install`, `db:deploy` ou `db:seed` à chaque fois — seulement la première fois (ou après reset).

---

# PARTIE 9 — Dépannage XAMPP + `.env`

## Erreur : `error parsing connection string`

- Utiliser **`mysql://`** et non `mysql://`
- Exemple correct : `mysql://root@localhost:3306/24h_au_village`

## Erreur : `Access denied for user 'root'@'localhost'`

- Vous avez un mot de passe root mais `.env` est sans mot de passe  
  → Ajouter le mot de passe : `mysql://root:VOTRE_MDP@localhost:3306/24h_au_village`
- Ou réinitialiser le mot de passe root dans XAMPP (documentation Apache Friends)

## Erreur : `Can't reach database server` / `ECONNREFUSED`

- MySQL n’est pas démarré → XAMPP → **Start** sur MySQL
- Vérifier port **3306** affiché en vert

## Erreur : `Unknown database '24h_au_village'`

- La base n’a pas été créée → PARTIE 4 (phpMyAdmin)

## phpMyAdmin : page blanche ou inaccessible

- Démarrer **Apache** dans XAMPP
- Essayer `http://127.0.0.1/phpmyadmin`

## Le site tourne mais admin boucle sur login

Vérifier dans `.env` :

```env
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Pas de `/` à la fin. Pas de `https` en local.

## Tout effacer et recommencer

```powershell
npx prisma db push --force-reset
npm run db:seed
```

---

# PARTIE 10 — Récapitulatif une page

| # | Action |
|---|--------|
| 1 | Installer XAMPP |
| 2 | XAMPP → **Start MySQL** (vert, port 3306) |
| 3 | **Admin** (MySQL) ou `http://localhost/phpmyadmin` |
| 4 | Créer base `24h_au_village`, interclassement `utf8mb4_unicode_ci` |
| 5 | `.env` → `DATABASE_URL="mysql://root@localhost:3306/24h_au_village"` + remplir secrets |
| 6 | `npm install` |
| 7 | `npm run db:deploy` |
| 8 | `npm run db:seed` |
| 9 | `npm run dev` |
| 10 | http://localhost:3000 |

---

## Suite

- Tests détaillés : [TUTORIEL_LOCAL_A_Z.md](./TUTORIEL_LOCAL_A_Z.md)
- Scénarios rapides : [LOCAL_TESTING.md](./LOCAL_TESTING.md)
- Production Hostinger : [DEPLOYMENT.md](./DEPLOYMENT.md)
