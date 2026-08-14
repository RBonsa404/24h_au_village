# API — routes prévues

Base : `/api`

## Public (sans auth)

| Méthode | Route | Description |
|---|---|---|
| GET | `/tickets` | Types de billets actifs |
| GET | `/products` | Catalogue boutique/stands |
| GET | `/delivery-zones` | Zones et frais livraison |
| POST | `/cart` | Panier session |
| POST | `/orders` | Créer commande |
| POST | `/payments/initiate` | Démarrer paiement |
| POST | `/payments/confirm` | Confirmer paiement mock |
| GET | `/health` | Santé app + DB (monitoring) |
| GET | `/orders/[id]/receipt` | PDF reçu |
| GET | `/tickets/[code]/pdf` | PDF billet |
| GET | `/cms/[slug]` | Contenu page CMS |

## Admin (auth + rôle)

| Méthode | Route | Rôle min. |
|---|---|---|
| GET | `/admin/dashboard` | FINANCE |
| GET/POST | `/admin/orders` | FINANCE |
| GET | `/admin/exports/sales` | FINANCE |
| POST | `/admin/scan` | ACCESS_CONTROL |
| CRUD | `/admin/ticket-types` | SUPER_ADMIN |
| CRUD | `/admin/products` | SUPER_ADMIN |
| CRUD | `/admin/cms/*` | COMMUNICATION |

## Validation

Tous les POST publics : schémas Zod dans `src/lib/validators/`.

## Rate limiting

Checkout et paiement : 10 req/min/IP (configurable).
