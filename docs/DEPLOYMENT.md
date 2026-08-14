# Guide de déploiement — Hostinger Business

Documentation finale (Phase 10) pour la mise en production de **24H AU VILLAGE**.

## Sommaire

1. [Prérequis](#1-prérequis)
2. [Préparation du dépôt](#2-préparation-du-dépôt)
3. [hPanel — application Node.js](#3-hpanel--application-nodejs)
4. [Domaine, DNS et SSL](#4-domaine-dns-et-ssl)
5. [Base MySQL](#5-base-mysql)
6. [Variables d'environnement](#6-variables-denvironnement)
7. [Premier déploiement](#7-premier-déploiement)
8. [Mises à jour (redéploiement)](#8-mises-à-jour-redéploiement)
9. [Stockage PDF et persistance](#9-stockage-pdf-et-persistance)
10. [Sécurité production](#10-sécurité-production)
11. [Vérifications post-déploiement](#11-vérifications-post-déploiement)
12. [Sauvegardes](#12-sauvegardes)
13. [Dépannage](#13-dépannage)
14. [Checklist go-live](#14-checklist-go-live)

---

## 1. Prérequis

| Élément | Minimum |
|---|---|
| Hébergement | **Hostinger Business** (Node.js 20.x) |
| Node.js | 20.x LTS (configuré dans hPanel) |
| Base de données | MySQL 8 / MariaDB (incluse Hostinger) |
| Domaine | Avec HTTPS (Let's Encrypt) |
| Dépôt Git | GitHub / GitLab (recommandé) |

> Le plan **Premium** Hostinger ne supporte pas les applications Node.js. Utiliser **Business** ou supérieur.

---

## 2. Préparation du dépôt

Avant le premier push production :

```bash
# Vérifier le build en local
cp .env.example .env
# Remplir .env avec des valeurs de test

npm install
npm run build
npm run start
```

Points de contrôle :

- [ ] `npm run build` réussit sans erreur
- [ ] Aucun secret dans le code source (`.env` dans `.gitignore`)
- [ ] Logos officiels dans `public/assets/logo/` (voir `public/assets/logo/README.md`)
- [ ] Comptes seed : **changer les mots de passe** avant le jour J

---

## 3. hPanel — application Node.js

1. Connexion [hPanel](https://hpanel.hostinger.com) → **Websites** → **Add Website**
2. Choisir **Node.js Web App**
3. Framework : **Next.js** (détection automatique)
4. Version Node.js : **20.x**
5. Connecter le dépôt Git (recommandé) ou upload ZIP

### Commandes Hostinger

| Étape | Commande |
|---|---|
| Install | `npm install` |
| Build | `npm run build` |
| Start | `npm run start` |

Le script `start` crée automatiquement les dossiers `storage/receipts` et `storage/tickets`.

### Port

Hostinger définit généralement `PORT` automatiquement. Next.js l'utilise via `next start`. Ne pas forcer un port en dur.

---

## 4. Domaine, DNS et SSL

1. Ajouter le domaine dans hPanel (ex. `24hauvillage.bf`)
2. Pointer les DNS :
   - **Nameservers Hostinger** (recommandé), ou
   - Enregistrement **A** vers l'IP du serveur
3. hPanel → **SSL** → activer **Let's Encrypt**
4. Activer **Force HTTPS**

Mettre à jour les variables **après** le domaine final :

```env
NEXT_PUBLIC_APP_URL=https://24hauvillage.bf
NEXTAUTH_URL=https://24hauvillage.bf
```

---

## 5. Base MySQL

1. hPanel → **Databases** → **MySQL Databases**
2. Créer : base, utilisateur, mot de passe fort
3. Noter l'hôte (souvent `localhost` sur le même serveur, ou hostname distant)

### Format `DATABASE_URL` (Prisma 7)

**Important** : utiliser le schéma `mariadb://` (pas `mysql://`) :

```env
DATABASE_URL="mariadb://USER:PASSWORD@HOST:3306/NOM_BASE"
```

Exemple :

```env
DATABASE_URL="mariadb://u24hv_prod:Xk9%21mP2@localhost:3306/24h_au_village"
```

> Si le mot de passe contient des caractères spéciaux (`@`, `#`, `!`), les encoder en [URL encoding](https://developer.mozilla.org/fr/docs/Glossary/Percent-encoding).

Charset recommandé : `utf8mb4_unicode_ci`.

---

## 6. Variables d'environnement

Configurer dans hPanel → Node.js App → **Environment Variables**.

### Obligatoires

| Variable | Description | Génération |
|---|---|---|
| `NODE_ENV` | `production` | — |
| `DATABASE_URL` | Connexion MariaDB/MySQL | hPanel MySQL |
| `NEXTAUTH_SECRET` | Sessions admin (32+ car.) | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | URL publique HTTPS | `https://votredomaine.bf` |
| `NEXT_PUBLIC_APP_URL` | URL publique HTTPS | idem |
| `TICKET_HMAC_SECRET` | Signature QR billets | `openssl rand -hex 32` |
| `PAYMENT_PROVIDER` | `mock` (puis agrégateur réel) | — |

### Recommandées

| Variable | Défaut | Description |
|---|---|---|
| `RATE_LIMIT_CHECKOUT` | `10` | Limite checkout / min / IP |
| `RATE_LIMIT_LOGIN` | `10` | Limite connexion admin / min / IP |
| `STORAGE_PATH` | `storage` | Racine des PDF générés |

### Optionnelles

| Variable | Description |
|---|---|
| `CART_SECRET` | Signature panier (sinon `NEXTAUTH_SECRET`) |
| `SMTP_*` | Envoi email reçus (non implémenté par défaut) |

### Ne jamais commiter

- Fichiers `.env`
- Secrets de seed de développement
- Clés API paiement réelles

---

## 7. Premier déploiement

### Option A — GitHub (recommandé)

1. Push du code sur la branche `main`
2. hPanel → connecter le dépôt
3. Déclencher le build
4. Via **SSH** (hPanel → Advanced → SSH Access) :

```bash
cd domains/votredomaine.bf/public_html   # chemin réel selon hPanel
npm run db:deploy
npm run db:seed    # première fois uniquement
```

> `db:seed` crée les comptes admin, le catalogue démo et le contenu CMS. **À n'exécuter qu'une seule fois** en production (ou après reset complet).

### Option B — Sans migrations versionnées

Si le dossier `prisma/migrations` n'existe pas encore :

```bash
npm run db:deploy    # équivalent : prisma db push
npm run db:seed
```

### Option C — Avec migrations Prisma

Après avoir créé des migrations en local (`npx prisma migrate dev`) :

```bash
npm run db:migrate:deploy
```

### Après le seed — actions immédiates

1. Se connecter en Super Admin → `/admin/settings/security`
2. **Reconfigurer la 2FA** avec un nouveau secret (ne pas garder le secret de dev `JBSWY3DPEHPK3PXP`)
3. Changer tous les mots de passe admin (hPanel ou script SQL + bcrypt)
4. Vérifier `/api/health` → `{ "status": "ok", "db": "connected" }`

---

## 8. Mises à jour (redéploiement)

1. Push Git sur `main` → rebuild automatique Hostinger
2. Si le schéma Prisma a changé :

```bash
npm run db:migrate:deploy
# ou
npm run db:deploy
```

3. Vérifier `/api/health`
4. Tester un parcours commande rapide

**Pas besoin** de redémarrer manuellement si Hostinger rebuild + restart automatiquement.

---

## 9. Stockage PDF et persistance

Les PDF (reçus, billets) sont écrits dans `storage/` (hors dépôt git).

| Dossier | Contenu |
|---|---|
| `storage/receipts/` | PDF reçus |
| `storage/tickets/` | PDF billets QR |

### Sur Hostinger

- Les fichiers survivent aux redéploiements **tant que le dossier n'est pas effacé**
- Inclure `storage/` dans les **sauvegardes hebdomadaires** (FTP / File Manager)
- Ne pas versionner `storage/` dans Git

En cas de perte des PDF : ils sont **régénérés** au prochain téléchargement (`ensureOrderDocuments`).

---

## 10. Sécurité production

| Mesure | Statut |
|---|---|
| HTTPS forcé | hPanel SSL |
| Headers CSP, HSTS, X-Frame-Options | `next.config.ts` |
| 2FA Super Admin | `/admin/settings/security` |
| Rate limit checkout / login | Variables `RATE_LIMIT_*` |
| Audit log | `/admin/settings/audit` |
| Mots de passe bcrypt cost 12 | Seed + auth |

### Comptes admin par défaut (seed)

| Email | Rôle | Action production |
|---|---|---|
| `admin@24hauvillage.bf` | Super Admin | 2FA + nouveau mot de passe |
| `finance@24hauvillage.bf` | Finance | Nouveau mot de passe |
| `com@24hauvillage.bf` | Communication | Nouveau mot de passe |
| `acces@24hauvillage.bf` | Contrôle accès | Nouveau mot de passe |

### Test headers

Après déploiement : [securityheaders.com](https://securityheaders.com) sur l'URL de production.

---

## 11. Vérifications post-déploiement

### Santé technique

```bash
curl https://votredomaine.bf/api/health
# → {"status":"ok","db":"connected",...}
```

### Parcours fonctionnels

| # | Test | URL / action |
|---|---|---|
| 1 | Accueil + logos | `/` |
| 2 | Billetterie | `/billetterie` → ajout panier |
| 3 | Checkout complet | panier → paiement mock → confirmation |
| 4 | PDF reçu + billet | boutons téléchargement |
| 5 | Récupération commande | `/commande` |
| 6 | Dashboard finance | `/admin/dashboard` (Finance) |
| 7 | Export CSV | boutons export dashboard |
| 8 | Scan QR | `/admin/scan` (Contrôle accès) |
| 9 | CMS | modifier une actualité → visible sur `/` |
| 10 | 2FA Super Admin | connexion avec code TOTP |

Guide détaillé : [LOCAL_TESTING.md](./LOCAL_TESTING.md)

---

## 12. Sauvegardes

| Élément | Fréquence | Méthode |
|---|---|---|
| Base MySQL | Quotidienne | hPanel Backups / export phpMyAdmin |
| `storage/` (PDFs) | Hebdomadaire | FTP / File Manager |
| Code | Continu | Git (GitHub) |
| Variables `.env` | À chaque changement | Coffre-fort (1Password, etc.) |

### Export MySQL manuel

hPanel → phpMyAdmin → base `24h_au_village` → **Exporter** → SQL.

---

## 13. Dépannage

### `error parsing connection string` (Prisma)

→ Vérifier `DATABASE_URL` commence par `mariadb://` et que le mot de passe est URL-encodé.

### Build échoue sur Hostinger

→ Vérifier Node 20.x, mémoire suffisante (plan Business), logs hPanel.
→ Tester `npm run build` en local avec la même version Node.

### Admin : boucle de connexion

→ `NEXTAUTH_URL` et `NEXT_PUBLIC_APP_URL` doivent correspondre **exactement** à l'URL HTTPS publique (sans slash final).

### PDF introuvables

→ Vérifier permissions écriture sur `storage/`.
→ Relancer `node scripts/ensure-storage.mjs` via SSH.

### 2FA : code toujours invalide

→ Synchroniser l'heure du téléphone (NTP).
→ Reconfigurer la 2FA sur `/admin/settings/security`.

### Paiement mock en production

→ Normal tant que `PAYMENT_PROVIDER=mock`. Voir [PAYMENT_PROVIDER.md](./PAYMENT_PROVIDER.md) pour brancher un agrégateur réel.

### Caméra scan refusée

→ HTTPS obligatoire. Vérifier `Permissions-Policy: camera=(self)` dans les headers.

---

## 14. Checklist go-live

Version imprimable : [GO_LIVE_CHECKLIST.md](./GO_LIVE_CHECKLIST.md)

- [ ] Domaine + HTTPS actifs
- [ ] Toutes les variables d'environnement configurées
- [ ] Base de données initialisée (`db:deploy` + `db:seed` ou migrations)
- [ ] Mots de passe admin changés
- [ ] 2FA Super Admin reconfigurée
- [ ] Logos officiels en place
- [ ] `/api/health` OK
- [ ] Parcours achat test réussi
- [ ] Export comptable testé
- [ ] Scan billet testé
- [ ] Sauvegardes DB planifiées
- [ ] Équipe formée (Finance, Communication, Contrôle accès)

---

## Ressources

| Document | Usage |
|---|---|
| [LOCAL_TESTING.md](./LOCAL_TESTING.md) | Scénarios de test |
| [SECURITY.md](./SECURITY.md) | Politique sécurité |
| [PAYMENT_PROVIDER.md](./PAYMENT_PROVIDER.md) | Paiement réel |
| [ROLES_PERMISSIONS.md](./ROLES_PERMISSIONS.md) | Comptes admin |
| [API.md](./API.md) | Routes API |

**Support Hostinger** : chat hPanel · **Documentation Prisma** : [prisma.io/docs](https://www.prisma.io/docs)
