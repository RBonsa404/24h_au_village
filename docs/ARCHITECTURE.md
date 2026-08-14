# Architecture technique — 24H AU VILLAGE

## Décision stack

| Couche | Choix | Justification |
|---|---|---|
| Framework | **Next.js 16** (App Router) | Full-stack TypeScript, SSR/SSG, API Routes, déploiement Hostinger Business |
| UI | Tailwind CSS 4 | Mobile-first, tokens charte graphique |
| 3D | React Three Fiber + Drei | Scène village légère, lazy-load |
| Animations | Framer Motion | Transitions 2D fluides |
| ORM | Prisma 7 + MySQL 8 | Typage fort, migrations, transactions |
| Auth admin | NextAuth v5 | Sessions sécurisées, extensible 2FA |
| Paiement | Interface abstraite | Mock maintenant, agrégateur demain |
| PDF | PDFKit + qrcode | Reçus/billets avec filigrane |

## Hébergement

**Hostinger Business** (Node.js 20.x) — requis pour Next.js applicatif.

## Principes non négociables

1. **Pas de compte visiteur** — panier session anonyme, identification commande par numéro + téléphone.
2. **Aucune perte de commande** — transactions DB atomiques, états explicites.
3. **Frais livraison hors paiement en ligne** — indicatifs uniquement.
4. **Contrôle QR jour J** — inclus dès la conception (scan + hash HMAC).

## Structure des couches

```
src/app/          → Pages et API Routes (App Router)
src/components/   → UI, layout, scènes 3D
src/lib/          → Prisma, paiement, ticket, utils
src/services/     → Logique métier (orders, pdf) — phases suivantes
prisma/           → Schéma, migrations, seed
docs/             → Documentation conception
storage/          → Uploads et PDFs générés (hors git)
```

## Flux commande (résumé)

1. Panier session → POST `/api/orders` (état `DRAFT`)
2. Validation client → `PENDING_PAYMENT`
3. `PaymentProvider.initiatePayment()` → écran mock
4. `confirmPayment()` → transaction DB : `PAID`, stock, tickets, PDF
5. Dashboard admin mis à jour immédiatement (pas de batch)

Voir [STATE_MACHINES.md](./STATE_MACHINES.md) pour le détail des états.
