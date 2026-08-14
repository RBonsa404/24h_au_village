# 24H AU VILLAGE — Plateforme événementielle APPART

Application web full-stack (Next.js) pour la billetterie, la boutique, le suivi comptable et la communication de l'événement **24H AU VILLAGE** au Burkina Faso.

## Stack

| Couche | Technologie |
|---|---|
| Front / Back | Next.js 16 (App Router) + TypeScript |
| UI | Tailwind CSS 4 + composants maison |
| 3D | React Three Fiber + Drei (lazy-load, fallback 2D) |
| Animations | Framer Motion |
| Base de données | MySQL 8 / MariaDB + Prisma 7 |
| Auth admin | NextAuth v5 + 2FA TOTP (Super Admin) |
| Paiement | Interface abstraite (`PAYMENT_PROVIDER=mock`) |
| PDF / QR | PDFKit + qrcode + scan jour J |

## Prérequis

- Node.js 20.x ou 22.x
- MySQL 8 / MariaDB (local ou Hostinger)
- npm 10+

## Installation rapide

```bash
cp .env.example .env
# Éditer DATABASE_URL (mariadb://), NEXTAUTH_SECRET, TICKET_HMAC_SECRET

npm install
npm run db:deploy
npm run db:seed
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build production |
| `npm run start` | Serveur production (+ init `storage/`) |
| `npm run db:deploy` | Appliquer le schéma Prisma (`db push`) |
| `npm run db:migrate:deploy` | Migrations versionnées (production) |
| `npm run db:seed` | Données de démonstration |
| `npm run db:studio` | Interface Prisma Studio |

## Santé (production)

```bash
curl https://votredomaine.bf/api/health
# → {"status":"ok","db":"connected",...}
```

## Documentation

| Fichier | Contenu |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Architecture technique |
| [docs/DATABASE.md](docs/DATABASE.md) | Schéma de données |
| [database/schema.dbml](database/schema.dbml) | ERD machine-readable |
| [docs/PAYMENT_PROVIDER.md](docs/PAYMENT_PROVIDER.md) | Brancher un agrégateur réel |
| [docs/SECURITY.md](docs/SECURITY.md) | Sécurité |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Charte graphique |
| [docs/ROLES_PERMISSIONS.md](docs/ROLES_PERMISSIONS.md) | Rôles admin |
| [docs/STATE_MACHINES.md](docs/STATE_MACHINES.md) | États métier |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | **Déploiement Hostinger (Phase 10)** |
| [docs/GO_LIVE_CHECKLIST.md](docs/GO_LIVE_CHECKLIST.md) | Checklist mise en production |
| [docs/LOCAL_TESTING.md](docs/LOCAL_TESTING.md) | Scénarios de test rapides |
| [docs/TUTORIEL_LOCAL_A_Z.md](docs/TUTORIEL_LOCAL_A_Z.md) | **Tutoriel installation locale A à Z** |
| [docs/TUTORIEL_XAMPP_COMPLET.md](docs/TUTORIEL_XAMPP_COMPLET.md) | **XAMPP + phpMyAdmin + `.env` (pas à pas)** |

## Logos

Placer les déclinaisons officielles dans `public/assets/logo/`. Voir `public/assets/logo/README.md`.

## Hébergement

**Hostinger Business** minimum (Node.js 20.x).

→ Guide complet : [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)  
→ Checklist jour J : [docs/GO_LIVE_CHECKLIST.md](docs/GO_LIVE_CHECKLIST.md)

## Phases livrées

| Phase | Contenu |
|---|---|
| 1–2 | Socle, CMS dynamique |
| 3–4 | Billetterie, boutique, tunnel commande |
| 5 | Paiement simulé (mock) |
| 6 | PDF reçu + billets QR |
| 7 | Dashboard finance, exports CSV |
| 8 | Scan QR contrôle d'accès |
| 9 | 2FA, audit, headers sécurité |
| 10 | Documentation déploiement production |

## Auteur / reprise

Projet conçu pour **Bonsa Abdoul Rachid** — reprise facilitée via la documentation dans `docs/` et les commentaires dans le code source.
