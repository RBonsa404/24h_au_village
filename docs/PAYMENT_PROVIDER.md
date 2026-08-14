# Module paiement abstrait

## Configuration

```env
PAYMENT_PROVIDER=mock
```

## Interface (`src/lib/payment/types.ts`)

```typescript
interface PaymentProviderInterface {
  readonly name: string;
  initiatePayment(input): Promise<PaymentSession>;
  confirmPayment(sessionId): Promise<PaymentResult>;
  cancelPayment(sessionId): Promise<void>;
}
```

## Implémentation actuelle : Mock

Fichier : `src/lib/payment/mock-provider.ts`

- Simule Mobile Money et carte
- Parcours : initiate → page `/checkout/paiement/[sessionId]` → confirm
- Succès/échec simulable pour les tests

## Brancher un agrégateur réel (ex. MoMo local)

1. Créer `src/lib/payment/momo-provider.ts` implémentant `PaymentProviderInterface`
2. Ajouter le case dans `src/lib/payment/payment-manager.ts` :
   ```typescript
   case "momo":
     provider = new MomoProvider();
     break;
   ```
3. Définir les variables `.env` du fournisseur (clés API, webhook secret)
4. Implémenter le webhook callback si nécessaire (`/api/payments/webhook`)
5. **Ne pas modifier** `OrderService` ni les pages checkout — uniquement le provider

## Journalisation

Chaque tentative (succès ou échec) → table `transactions` avec :
- `provider`, `provider_ref`, `status`, `amount`, `metadata` (JSON)

## Idempotence

Utiliser `orders.idempotency_key` pour éviter les doubles paiements en cas de retry réseau.
