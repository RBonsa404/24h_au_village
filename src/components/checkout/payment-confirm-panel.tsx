"use client";

import { useState, useTransition } from "react";
import { confirmPaymentAction } from "@/lib/checkout/actions";
import { Button } from "@/components/ui/button";
import { formatFcfa } from "@/lib/utils";

export function PaymentConfirmPanel({
  sessionId,
  amount,
  orderNumber,
}: {
  sessionId: string;
  amount: number;
  orderNumber: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm(simulateFailure: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await confirmPaymentAction(sessionId, simulateFailure);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="mx-auto max-w-md space-y-6 text-center">
      <div className="rounded-2xl border border-earth/10 bg-village-white p-8 shadow-sm">
        <p className="text-sm text-warm-gray">Simulation — {orderNumber}</p>
        <p className="mt-2 text-3xl font-bold text-forest">{formatFcfa(amount)}</p>
        <p className="mt-4 text-sm text-warm-gray">
          Confirmez le paiement sur votre téléphone (simulation), puis validez ci-dessous.
        </p>
      </div>

      {error && <p className="text-sm text-error">{error}</p>}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" disabled={pending} onClick={() => confirm(false)}>
          {pending ? "Traitement…" : "Paiement réussi"}
        </Button>
        <Button size="lg" variant="outline" disabled={pending} onClick={() => confirm(true)}>
          Simuler un échec
        </Button>
      </div>
    </div>
  );
}
