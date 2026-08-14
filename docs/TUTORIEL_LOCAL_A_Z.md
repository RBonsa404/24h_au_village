# Tutoriel A à Z — Installation et tests en local

Guide pas à pas pour installer **24H AU VILLAGE** sur votre machine et tester toutes les fonctionnalités, sans connexion Internet de production.

**Durée estimée** : 30 à 45 minutes (première installation).

**Système ciblé** : Windows 10/11 (les commandes PowerShell sont indiquées ; équivalents macOS/Linux mentionnés quand utile).

---

## Sommaire

1. [Ce que vous allez obtenir](#1-ce-que-vous-allez-obtenir)
2. [Prérequis logiciels](#2-prérequis-logiciels)
3. [Installer Node.js](#3-installer-nodejs)
4. [Installer MySQL (base de données)](#4-installer-mysql-base-de-données)
5. [Récupérer le projet](#5-récupérer-le-projet)
6. [Créer la base de données](#6-créer-la-base-de-données)
7. [Configurer le fichier `.env`](#7-configurer-le-fichier-env)
8. [Installer les dépendances](#8-installer-les-dépendances)
9. [Initialiser la base (schéma + données démo)](#9-initialiser-la-base-schéma--données-démo)
10. [Lancer l'application](#10-lancer-lapplication)
11. [Vérifier que tout fonctionne](#11-vérifier-que-tout-fonctionne)
12. [Parcours de test visiteur (achat complet)](#12-parcours-de-test-visiteur-achat-complet)
13. [Tests admin par rôle](#13-tests-admin-par-rôle)
14. [Réinitialiser la base](#14-réinitialiser-la-base)
15. [Dépannage](#15-dépannage)
16. [Récapitulatif des commandes](#16-récapitulatif-des-commandes)

---

## 1. Ce que vous allez obtenir

À la fin de ce tutoriel :

- Le site public sur **http://localhost:3000**
- L'espace admin sur **http://localhost:3000/admin/login**
- Une base MySQL remplie avec billets, produits, pages CMS et comptes de test
- La possibilité de simuler un achat, générer des PDF, scanner des billets, etc.

---

## 2. Prérequis logiciels

| Logiciel | Version | Rôle |
|---|---|---|
| **Node.js** | 20.x ou 22.x LTS | Exécuter Next.js |
| **npm** | 10+ (inclus avec Node) | Gérer les paquets |
| **MySQL** | 8.x ou MariaDB 10.x | Stocker les données |

Optionnel mais utile :

- **Git** — cloner le dépôt
- **VS Code** ou **Cursor** — éditer le code et le `.env`
- **Google Authenticator** (mobile) — tester la 2FA Super Admin

---

## 3. Installer Node.js

### Windows

1. Aller sur [https://nodejs.org](https://nodejs.org)
2. Télécharger la version **LTS** (20.x ou 22.x)
3. Lancer l'installateur → cocher **« Add to PATH »**
4. Redémarrer le terminal (PowerShell ou CMD)

### Vérification

Ouvrir **PowerShell** et taper :

```powershell
node -v
npm -v
```

Exemple de sortie attendue :

```
v20.18.0
10.8.2
```

Si `node` n'est pas reconnu → réinstaller Node.js ou redémarrer l'ordinateur.

---

## 4. Installer MySQL (base de données)

### Option A — XAMPP (recommandé sur Windows)

1. Télécharger [XAMPP](https://www.apachefriends.org/) (version avec MySQL/MariaDB)
2. Installer → lancer **XAMPP Control Panel**
3. Cliquer **Start** sur la ligne **MySQL**
4. Le service écoute sur le port **3306** (par défaut)

Mot de passe root par défaut XAMPP : souvent **vide** (aucun mot de passe).

### Option B — MySQL Installer officiel

1. [MySQL Community Installer](https://dev.mysql.com/downloads/installer/)
2. Choisir « MySQL Server » + « MySQL Workbench »
3. Noter le mot de passe **root** choisi à l'installation

### Option C — Docker

```bash
docker run -d --name mysql-24hv -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=24h_au_village -p 3306:3306 mysql:8
```

Dans ce cas : `DATABASE_URL="mysql://root:root@localhost:3306/24h_au_village"`

### Vérification

Avec XAMPP : le voyant MySQL doit être **vert** dans le panneau de contrôle.

---

## 5. Récupérer le projet

### Si vous avez déjà le dossier sur le Bureau

```powershell
cd C:\Users\VOTRE_NOM\Desktop\24H_AU_VILLAGE
```

(Adapter le chemin selon votre machine.)

### Si le projet est sur GitHub

```powershell
cd C:\Users\VOTRE_NOM\Desktop
git clone <URL_DU_DEPOT>
cd 24H_AU_VILLAGE
```

---

## 6. Créer la base de données

La base doit exister **avant** de lancer Prisma.

### Via phpMyAdmin (XAMPP)

1. XAMPP → **Admin** à côté de MySQL (ouvre phpMyAdmin)
2. Onglet **Bases de données**
3. Nom : `24h_au_village`
4. Interclassement : `utf8mb4_unicode_ci`
5. Cliquer **Créer**

### Via ligne de commande

```powershell
# Si mysql est dans le PATH (XAMPP : C:\xampp\mysql\bin\mysql.exe)
mysql -u root -e "CREATE DATABASE 24h_au_village CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Si root a un mot de passe :

```powershell
mysql -u root -p -e "CREATE DATABASE 24h_au_village CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

## 7. Configurer le fichier `.env`

### Étape 1 — Copier le modèle

**PowerShell** (dans le dossier du projet) :

```powershell
Copy-Item .env.example .env
```

**macOS / Linux** :

```bash
cp .env.example .env
```

### Étape 2 — Éditer `.env`

Ouvrir `.env` avec Cursor, VS Code ou Notepad.

**Exemple complet pour développement local** (XAMPP, root sans mot de passe) :

```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Base de données — IMPORTANT : utiliser mysql:// (pas mysql://)
DATABASE_URL="mysql://root@localhost:3306/24h_au_village"

# Auth admin
NEXTAUTH_SECRET="dev-secret-local-32-caracteres-minimum-ok"
NEXTAUTH_URL=http://localhost:3000

# Paiement simulé
PAYMENT_PROVIDER=mock

# Signature billets QR
TICKET_HMAC_SECRET="dev-hmac-secret-local-changez-moi-32"

# Limites (optionnel)
RATE_LIMIT_CHECKOUT=10
RATE_LIMIT_LOGIN=10

# Stockage PDF
STORAGE_PATH=storage
```

### Cas courants pour `DATABASE_URL`

| Situation | Valeur |
|---|---|
| XAMPP, root **sans** mot de passe | `mysql://root@localhost:3306/24h_au_village` |
| XAMPP, root mot de passe `secret` | `mysql://root:secret@localhost:3306/24h_au_village` |
| Mot de passe avec `!` ou `@` | Encoder en URL (`!` → `%21`, `@` → `%40`) |

> **Erreur fréquente** : laisser `password` du template — sur XAMPP standard, root n'a **pas** de mot de passe.

---

## 8. Installer les dépendances

Dans le dossier du projet :

```powershell
npm install
```

Durée : 1 à 3 minutes. À la fin, Prisma génère automatiquement le client (`postinstall`).

En cas d'erreur réseau : vérifier la connexion Internet et relancer `npm install`.

---

## 9. Initialiser la base (schéma + données démo)

Deux commandes à enchaîner :

```powershell
npm run db:deploy
```

→ Crée toutes les tables dans MySQL.

```powershell
npm run db:seed
```

→ Insère les données de démonstration :
- 4 comptes admin
- 4 types de billets
- 3 produits boutique
- 3 zones de livraison
- Contenu CMS (accueil, à propos, programme…)

**Sortie attendue du seed** : message `🌱 Seed 24H AU VILLAGE...` puis fin sans erreur.

---

## 10. Lancer l'application

### Mode développement (recommandé pour les tests)

```powershell
npm run dev
```

Attendre :

```
▲ Next.js 16.x.x
- Local:   http://localhost:3000
✓ Ready
```

Ouvrir le navigateur : **http://localhost:3000**

> Laisser ce terminal ouvert tant que vous testez. `Ctrl + C` arrête le serveur.

### Mode production local (optionnel)

```powershell
npm run build
npm run start
```

Utile pour vérifier le build avant déploiement Hostinger.

---

## 11. Vérifier que tout fonctionne

### Test 1 — Page d'accueil

Ouvrir : http://localhost:3000  
→ La page d'accueil « 24H AU VILLAGE » s'affiche.

### Test 2 — Santé technique

Ouvrir : http://localhost:3000/api/health  

Réponse attendue (JSON) :

```json
{
  "status": "ok",
  "db": "connected",
  "version": "0.1.0",
  "timestamp": "..."
}
```

Si `"db": "error"` → voir [section Dépannage](#15-dépannage).

### Test 3 — Billetterie

Ouvrir : http://localhost:3000/billetterie  
→ Les 4 types de billets démo sont visibles.

### Test 4 — Admin

Ouvrir : http://localhost:3000/admin/login  
→ Formulaire de connexion admin.

---

## 12. Parcours de test visiteur (achat complet)

Suivez ce scénario une première fois de bout en bout.

### Étape A — Ajouter un billet au panier

1. Aller sur `/billetterie`
2. Cliquer **Ajouter au panier** sur « Plein tarif » (2 000 FCFA)
3. Optionnel : aller sur `/boutique` et ajouter un produit

### Étape B — Panier

1. Cliquer l'icône panier ou aller sur `/panier`
2. Vérifier le sous-total
3. Cliquer **Commander**

### Étape C — Formulaire commande

Remplir :

| Champ | Exemple |
|---|---|
| Prénom | Awa |
| Nom | Ouédraogo |
| Téléphone | `70123456` ou `+226 70 12 34 56` |
| Zone d'habitation | Ouagadougou, Zone 1 |
| Livraison | Décochée (premier test) |

Cliquer **Continuer vers le paiement**.

### Étape D — Paiement simulé

1. Choisir **Mobile Money** ou **Carte**
2. Sur la page de confirmation mock, cliquer **Confirmer le paiement**
3. → Redirection vers la page de **confirmation**

### Étape E — Téléchargements

Sur la page de confirmation :

- Cliquer **Reçu PDF** → fichier téléchargé
- Cliquer **Billet — Plein tarif** → PDF avec QR

Les fichiers sont aussi dans :

```
storage/receipts/
storage/tickets/
```

### Étape F — Récupérer la commande plus tard

1. Noter le **n° de commande** (ex. `24HV-2026-00001`)
2. Aller sur `/commande`
3. Saisir le n° + le même téléphone
4. Re-télécharger les PDF

### Test livraison (second achat)

1. Refaire un achat en cochant **Livraison**
2. Choisir une zone (ex. 1 500 FCFA)
3. Vérifier : les frais livraison sont **affichés** mais **pas inclus** dans le montant payé en ligne

### Test échec paiement

1. Nouvel achat jusqu'à la page paiement mock
2. Cliquer **Simuler un échec**
3. → Commande annulée, stock non décrémenté

---

## 13. Tests admin par rôle

### Comptes de test (seed)

| Rôle | Email | Mot de passe |
|---|---|---|
| Super Admin | `admin@24hauvillage.bf` | `ChangeMe2026!` |
| Finance | `finance@24hauvillage.bf` | `ChangeMe2026!` |
| Communication | `com@24hauvillage.bf` | `ChangeMe2026!` |
| Contrôle accès | `acces@24hauvillage.bf` | `ChangeMe2026!` |

---

### Communication — CMS

1. `/admin/login` → `com@24hauvillage.bf`
2. **Pages & blocs** → Page d'accueil → modifier un texte
3. Ouvrir `/` dans un autre onglet → le changement est visible **sans redémarrer** le serveur

---

### Super Admin — Catalogue + 2FA

#### Connexion avec 2FA

1. `/admin/login` → `admin@24hauvillage.bf` / `ChangeMe2026!`
2. Une deuxième étape **Code 2FA** apparaît
3. Sur le téléphone, ajouter un compte dans **Google Authenticator** :
   - **Saisie manuelle** du secret : `JBSWY3DPEHPK3PXP`
   - Ou scanner le QR sur `/admin/settings/security` (après connexion si déjà configuré)
4. Saisir le code à 6 chiffres → accès au dashboard

#### Catalogue

1. Menu **Catalogue** → créer ou modifier un billet
2. Vérifier sur `/billetterie` (sans redémarrage)

#### Sécurité

- `/admin/settings/security` — gérer la 2FA
- `/admin/settings/audit` — journal des actions

---

### Finance — Ventes

1. `/admin/login` → `finance@24hauvillage.bf`
2. Redirection vers `/admin/dashboard`
3. Vérifier les KPI après vos achats test
4. **Export commandes (CSV)** → ouvrir dans Excel (séparateur `;`)
5. **Commandes** → marquer une livraison « Livrée »

---

### Contrôle accès — Scan jour J

1. `/admin/login` → `acces@24hauvillage.bf`
2. Redirection automatique vers `/admin/scan`
3. Essayer d'aller sur `/admin/cms` → **bloqué** (retour vers scan)
4. Saisir le code billet du PDF (ex. `24HV-XXXXXXXX`) ou activer la caméra
5. Premier scan → **Entrée autorisée** (vert)
6. Second scan du même code → **Billet déjà utilisé** (orange)

---

## 14. Réinitialiser la base

Pour repartir de zéro (efface toutes les données locales) :

```powershell
npx prisma db push --force-reset
npm run db:seed
```

Ou explorer / modifier manuellement :

```powershell
npm run db:studio
```

→ Ouvre Prisma Studio dans le navigateur (interface visuelle sur la base).

---

## 15. Dépannage

### `error parsing connection string` / Prisma refuse `DATABASE_URL`

**Cause** : mauvais préfixe ou mot de passe mal encodé.

**Solution** :

- Utiliser `mysql://` et non `mysql://`
- Exemple XAMPP sans mot de passe : `mysql://root@localhost:3306/24h_au_village`

---

### `Can't reach database server` / `ECONNREFUSED`

**Cause** : MySQL n'est pas démarré.

**Solution** :

- XAMPP → **Start** sur MySQL
- Vérifier le port 3306 libre

---

### `Access denied for user 'root'@'localhost'`

**Cause** : mauvais mot de passe dans `DATABASE_URL`.

**Solution** : corriger le mot de passe dans `.env` (encoder les caractères spéciaux).

---

### Le port 3000 est déjà utilisé

```powershell
# Trouver le processus (PowerShell)
netstat -ano | findstr :3000

# Ou lancer sur un autre port
$env:PORT=3001; npm run dev
```

Puis ouvrir http://localhost:3001 et mettre à jour `NEXTAUTH_URL` et `NEXT_PUBLIC_APP_URL` dans `.env`.

---

### Page admin : boucle de connexion

**Cause** : `NEXTAUTH_URL` ne correspond pas à l'URL du navigateur.

**Solution** : en local, les deux doivent être exactement :

```env
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Code 2FA toujours invalide

- Vérifier l'heure du téléphone (synchronisation automatique activée)
- Utiliser le secret seed : `JBSWY3DPEHPK3PXP`
- Attendre le prochain code (les codes changent toutes les 30 s)

---

### PDF ne se télécharge pas

```powershell
node scripts/ensure-storage.mjs
```

Vérifier que les dossiers `storage/receipts` et `storage/tickets` existent.

---

### `npm run db:seed` échoue

1. Vérifier que `npm run db:deploy` a réussi avant
2. Vérifier `DATABASE_URL` dans `.env`
3. Relire le message d'erreur dans le terminal

---

## 16. Récapitulatif des commandes

| Commande | Quand l'utiliser |
|---|---|
| `npm install` | Première fois / après `git pull` |
| `npm run db:deploy` | Créer ou mettre à jour les tables |
| `npm run db:seed` | Charger les données démo |
| `npm run dev` | Lancer les tests (quotidien) |
| `npm run build` | Vérifier le build production |
| `npm run start` | Serveur production local |
| `npm run db:studio` | Explorer la base visuellement |
| `npx prisma db push --force-reset` | Tout effacer et recréer les tables |

---

## URLs utiles en local

| URL | Description |
|---|---|
| http://localhost:3000 | Accueil |
| http://localhost:3000/billetterie | Billets |
| http://localhost:3000/boutique | Boutique |
| http://localhost:3000/panier | Panier |
| http://localhost:3000/commande | Récupérer une commande |
| http://localhost:3000/admin/login | Connexion admin |
| http://localhost:3000/admin/dashboard | Dashboard finance |
| http://localhost:3000/admin/scan | Scan billets |
| http://localhost:3000/api/health | Santé app + DB |

---

## Suite

Une fois les tests locaux validés :

- **Production** → [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Checklist jour J** → [GO_LIVE_CHECKLIST.md](./GO_LIVE_CHECKLIST.md)
- **Scénarios rapides** → [LOCAL_TESTING.md](./LOCAL_TESTING.md)

---

*Tutoriel 24H AU VILLAGE — installation locale pour tests.*
