# Machines à états métier

## Commande (`OrderStatus`)

```
DRAFT
  │  (validation formulaire + création)
  ▼
PENDING_PAYMENT
  │  (paiement confirmé)          (échec / timeout 15 min)
  ▼                               ▼
PAID                          CANCELLED
  │
  └──► REFUNDED (manuel admin, cas exceptionnel)
```

**Règle** : passage à `PAID` dans une transaction Prisma unique :
- Mise à jour statut + `paid_at`
- Décrément stock/quota
- Création tickets + receipt
- Génération PDF

## Transaction paiement (`PaymentStatus`)

```
INITIATED → SUCCESS
         └→ FAILED
```

Chaque transition journalisée dans `transactions`.

## Billet (`TicketStatus`)

```
VALID → USED     (scan jour J, irréversible)
     └→ CANCELLED (annulation commande admin)
```

Scan : vérifier `verification_hash` puis `status === VALID`.

## Livraison (`DeliveryStatus`)

```
NOT_APPLICABLE   (wants_delivery = false)
PENDING          (livraison demandée)
    └→ DELIVERED (saisie admin Finance)
```

Les frais `delivery_fee_indicative` ne modifient jamais `total_paid_online`.
