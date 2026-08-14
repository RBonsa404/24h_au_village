"use client";

import { useState, useTransition } from "react";
import { startPayment } from "@/lib/checkout/actions";
import { Button } from "@/components/ui/button";
import { formatFcfa } from "@/lib/utils";

type OrderSummary = {
  id: string;
  orderNumber: string;
  totalPaidOnline: number;
  deliveryFeeIndicative: number;
  wantsDelivery: boolean;
};

export function PaymentMethodForm({ order }: { order: OrderSummary }) {
  const [method, setMethod] = useState<"MOBILE_MONEY" | "CARD">("MOBILE_MONEY");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handlePay() {
    setError(null);
    startTransition(async () => {
      const result = await startPayment(order.id, method);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="rounded-xl border border-earth/10 bg-beige/30 p-5">
        <p className="text-sm text-warm-gray">Commande</p>
        <p className="text-xl font-bold text-earth">{order.orderNumber}</p>
        <p className="mt-2 text-2xl font-bold text-forest">{formatFcfa(order.totalPaidOnline)}</p>
        {order.wantsDelivery && order.deliveryFeeIndicative > 0 && (
          <p className="mt-2 text-sm text-warning">
            + {formatFcfa(order.deliveryFeeIndicative)} livraison (hors paiement en ligne)
          </p>
        )}
      </div>

      <fieldset className="space-y-3">
        <legend className="font-semibold text-earth">Moyen de paiement (simulation)</legend>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-earth/15 p-4 has-[:checked]:border-forest has-[:checked]:bg-forest/5">
          <input
            type="radio"
            name="method"
            value="MOBILE_MONEY"
            checked={method === "MOBILE_MONEY"}
            onChange={() => setMethod("MOBILE_MONEY")}
          />
          <span>Mobile Money (Orange / Moov / Telecel)</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-earth/15 p-4 has-[:checked]:border-forest has-[:checked]:bg-forest/5">
          <input
            type="radio"
            name="method"
            value="CARD"
            checked={method === "CARD"}
            onChange={() => setMethod("CARD")}
          />
          <span>Carte bancaire</span>
        </label>
      </fieldset>

      {error && <p className="text-sm text-error">{error}</p>}

      <Button type="button" size="lg" className="w-full" disabled={pending} onClick={handlePay}>
        {pending ? "Redirection…" : "Payer maintenant"}
      </Button>
    </div>
  );
}
