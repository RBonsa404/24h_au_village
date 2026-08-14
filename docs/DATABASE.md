# Base de données — 24H AU VILLAGE

Source de vérité : `prisma/schema.prisma`  
Visualisation : `database/schema.dbml`

## Domaines

### Auth admin
- `users`, `accounts`, `sessions`, `verification_tokens`

### Catalogue
- `ticket_types` — billets paramétrables (prix, quota, période)
- `products` — merchandise + stands (`ProductCategory`)
- `delivery_zones` — barème livraison (1 000–2 000 FCFA)

### Ventes (cœur métier)
- `orders` — commande visiteur sans compte
- `order_items` — lignes billet ou produit
- `transactions` — journal paiement (chaque tentative)
- `receipts` — reçu PDF
- `tickets` — billets numériques + hash anti-fraude

### CMS
- `cms_pages`, `cms_blocks`, `announcements`, `program_items`, `banners`, `site_settings`

### Comptabilité
- `expenses` — frais manuels
- `audit_logs` — traçabilité actions admin

## Règles métier critiques

| Règle | Implémentation |
|---|---|
| Frais livraison non payés en ligne | `delivery_fee_indicative` séparé de `total_paid_online` |
| Montant payé en ligne | `total_paid_online` = `subtotal_amount` uniquement |
| Anti-fraude billet | `ticket_code` + `verification_hash` (HMAC-SHA256) |
| Numérotation | `24HV-YYYY-NNNNN` (commandes), `REC-YYYY-NNNNN` (reçus) |
| Stock | Décrément atomique dans transaction Prisma `$transaction` |

## Index performance (pics ~3 000 participants)

- `orders(status, paid_at)`, `orders(order_number)`, `orders(phone)`
- `tickets(ticket_code)`, `tickets(verification_hash)`
- `transactions(order_id, status)`

## Migrations

```bash
npx prisma migrate dev --name init
npm run db:seed
```
