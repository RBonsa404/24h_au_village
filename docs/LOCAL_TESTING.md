# Guide de test en local

> **Tutoriel complet pas à pas** (installation de A à Z) : [TUTORIEL_LOCAL_A_Z.md](./TUTORIEL_LOCAL_A_Z.md)

## 1. Prérequis

- Node.js 20.x ou 22.x
- MySQL 8 (XAMPP, WAMP, Docker, ou MySQL natif)
- npm 10+

## 2. Installation

```bash
git clone <repo>
cd 24H_AU_VILLAGE
cp .env.example .env
```

Éditer `.env` :

```env
DATABASE_URL="mysql://root@localhost:3306/24h_au_village"
NEXTAUTH_SECRET="dev-secret-changez-moi-32chars-min"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
TICKET_HMAC_SECRET="dev-hmac-secret-changez-moi"
PAYMENT_PROVIDER=mock
```

Créer la base MySQL :

```sql
CREATE DATABASE 24h_au_village CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Puis :

```bash
npm install
npm run db:deploy
npm run db:seed
npm run dev
```

→ [http://localhost:3000](http://localhost:3000)

## 3. Comptes admin de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Super Admin | admin@24hauvillage.bf | ChangeMe2026! |
| Finance | finance@24hauvillage.bf | ChangeMe2026! |
| Communication | com@24hauvillage.bf | ChangeMe2026! |
| Contrôle accès | acces@24hauvillage.bf | ChangeMe2026! |

**Changez ces mots de passe avant toute mise en production.**

## 4. Données démo (seed)

- 4 types de billets (Plein tarif 2 000 F, Enfant 1 000 F, Famille 6 000 F, VIP 10 000 F)
- 3 produits (Casquette, T-shirt, Stand)
- 3 zones livraison (1 000 / 1 500 / 2 000 FCFA)
- Pages CMS, programme, réglages contact

## 5. Scénarios de test manuels

### Billetterie sans livraison
1. Aller sur `/billetterie` (Phase 3 — tunnel complet)
2. Ajouter un billet plein tarif
3. Remplir nom, prénom, zone, téléphone
4. Ne pas cocher livraison
5. Payer (mock) → succès
6. Télécharger reçu + billet PDF
7. Vérifier apparition dans admin

### Avec livraison
1. Cocher livraison, choisir zone
2. Vérifier frais indicatif affiché
3. Vérifier que le total en ligne **n'inclut pas** les frais livraison

### Paiement échec
1. Simuler échec sur page paiement mock
2. Commande reste non payée, stock non décrémenté

### Tunnel de commande (Phase 4)

1. Panier non vide → **Commander** → `/checkout`
2. Remplir nom, prénom, téléphone (+226), zone d'habitation
3. Tester avec et sans livraison — vérifier que les frais livraison ne sont pas dans le total en ligne
4. Choisir Mobile Money ou Carte → confirmer paiement simulé
5. Page de confirmation avec n° commande
6. Tester **Simuler un échec** — commande annulée, stock non décrémenté

### PDF reçu & billets QR (Phase 6)

1. Après paiement réussi, page `/checkout/confirmation/[orderId]` affiche boutons **Reçu PDF** et **Billet(s)**
2. Télécharger le reçu — vérifier montant payé en ligne et mention livraison indicative si applicable
3. Télécharger chaque billet — vérifier QR scannable (contenu = code `24HV-…`) et code lisible
4. Aller sur `/commande` — retrouver la commande avec n° + téléphone, re-télécharger les PDF
5. Admin : `/admin/login` avec `finance@24hauvillage.bf` → **Commandes** — vérifier apparition immédiate
6. Fichiers générés localement dans `storage/receipts/` et `storage/tickets/` (non versionnés)

### Billetterie & panier (Phase 3)

1. Aller sur `/billetterie` — ajouter un billet au panier
2. Aller sur `/boutique` — ajouter un produit
3. Ouvrir `/panier` — vérifier sous-total et quantités
4. Admin : `/admin/login` avec `admin@24hauvillage.bf` → **Catalogue** → créer billet « VIP »
5. Vérifier apparition sur `/billetterie` sans redémarrage

### Connexion admin CMS (Phase 2)

1. Aller sur `/admin/login`
2. Se connecter avec `com@24hauvillage.bf` / `ChangeMe2026!`
3. Modifier un bloc sur **Pages & blocs → Page d'accueil**
4. Vérifier le changement sur `/` sans redémarrer le serveur

### Dashboard finance & exports (Phase 7)

1. Connexion `finance@24hauvillage.bf` / `ChangeMe2026!` → redirection vers `/admin/dashboard`
2. Vérifier KPI : CA en ligne, commandes, billets, livraisons en attente
3. Vérifier répartition billetterie / boutique et moyens de paiement
4. Cliquer **Export commandes (CSV)** — ouvrir dans Excel (séparateur `;`, UTF-8)
5. Cliquer **Export lignes (CSV)** — une ligne par article vendu
6. Aller dans **Commandes** — marquer une livraison comme « Livrée »
7. Filtrer par période (API) : `/api/admin/exports/sales?from=2026-01-01&to=2026-12-31`

### Scan QR jour J (Phase 8)

1. Connexion `acces@24hauvillage.bf` / `ChangeMe2026!` → redirection `/admin/scan`
2. Vérifier que l'accès CMS/Catalogue est bloqué pour ce rôle
3. **Activer la caméra** ou saisir un code `24HV-…` manuellement
4. Premier scan d'un billet valide → message vert « Entrée autorisée », statut `USED`
5. Second scan du même billet → message orange « Billet déjà utilisé »
6. Code inconnu → message rouge « Billet introuvable »
7. Compteurs : entrées du jour + billets valides restants
8. Super Admin : peut aussi accéder via `/admin/scan` (lien Admin dans l'en-tête)

### Sécurité & 2FA (Phase 9)

1. Connexion `admin@24hauvillage.bf` / `ChangeMe2026!` → étape **2FA** demandée
2. Configurer l'app d'authentification avec le secret seed `JBSWY3DPEHPK3PXP` (ou scanner le QR sur `/admin/settings/security`)
3. Saisir le code TOTP à 6 chiffres → accès dashboard
4. `/admin/settings/security` — activer/désactiver la 2FA (Super Admin)
5. `/admin/settings/audit` — journal : connexions, scans, exports, livraisons
6. Vérifier headers sécurité : CSP, X-Frame-Options, HSTS (production)
7. Tester rate limit login : 10 tentatives/min/IP (`RATE_LIMIT_LOGIN`)

### Mise en production (Phase 10)

1. Lire [DEPLOYMENT.md](./DEPLOYMENT.md) — guide Hostinger Business complet
2. Cocher [GO_LIVE_CHECKLIST.md](./GO_LIVE_CHECKLIST.md) avant ouverture au public
3. Vérifier `curl http://localhost:3000/api/health` en local → `status: ok`
4. En production : changer mots de passe seed + reconfigurer 2FA Super Admin

## 6. Outils utiles

```bash
npm run db:studio    # Explorer la base
npx prisma migrate reset  # Réinitialiser DB + re-seed
```
