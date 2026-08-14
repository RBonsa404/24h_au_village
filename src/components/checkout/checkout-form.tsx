"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ValidatedCart } from "@/lib/cart/types";
import { submitCheckout } from "@/lib/checkout/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatFcfa } from "@/lib/utils";

type DeliveryZone = { id: string; name: string; fee: number };

export function CheckoutForm({
  cart,
  deliveryZones,
}: {
  cart: ValidatedCart;
  deliveryZones: DeliveryZone[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [wantsDelivery, setWantsDelivery] = useState(false);
  const [deliveryZoneId, setDeliveryZoneId] = useState("");

  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  const selectedZone = deliveryZones.find((z) => z.id === deliveryZoneId);
  const deliveryFee = wantsDelivery && selectedZone ? selectedZone.fee : 0;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      const result = await submitCheckout(fd);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-earth">Vos coordonnées</h2>
        <p className="text-sm text-warm-gray">
          Aucun compte requis. Ces informations servent à votre commande et à vous joindre.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="firstName">Prénom *</Label>
            <Input id="firstName" name="firstName" required autoComplete="given-name" />
          </div>
          <div>
            <Label htmlFor="lastName">Nom *</Label>
            <Input id="lastName" name="lastName" required autoComplete="family-name" />
          </div>
        </div>
        <div>
          <Label htmlFor="phone">Téléphone *</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+226 71 63 56 88"
            autoComplete="tel"
          />
        </div>
        <div>
          <Label htmlFor="residenceZone">Zone d&apos;habitation *</Label>
          <Input
            id="residenceZone"
            name="residenceZone"
            required
            placeholder="Quartier, secteur, commune…"
          />
        </div>
        <div>
          <Label htmlFor="email">Email (optionnel — pour recevoir le reçu)</Label>
          <Input id="email" name="email" type="email" autoComplete="email" />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-earth/10 bg-beige/30 p-5">
        <h2 className="text-xl font-bold text-earth">Livraison</h2>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="wantsDelivery"
            checked={wantsDelivery}
            onChange={(e) => setWantsDelivery(e.target.checked)}
            className="mt-1"
          />
          <span className="text-sm text-earth">
            Je souhaite une livraison de mes articles (hors billets d&apos;entrée à présenter sur place).
          </span>
        </label>

        {wantsDelivery && (
          <div>
            <Label htmlFor="deliveryZoneId">Zone de livraison *</Label>
            <select
              id="deliveryZoneId"
              name="deliveryZoneId"
              required
              value={deliveryZoneId}
              onChange={(e) => setDeliveryZoneId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-earth/20 bg-village-white px-3 py-2 text-earth"
            >
              <option value="">Choisir une zone…</option>
              {deliveryZones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} — {formatFcfa(z.fee)} (à régler à la livraison)
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-warning">
              Les frais de livraison sont <strong>indicatifs</strong> et réglés en espèces au livreur, jamais en ligne.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-earth/10 p-5">
        <h2 className="text-xl font-bold text-earth">Récapitulatif</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {cart.items.map((line) => (
            <li key={line.key} className="flex justify-between gap-4">
              <span className="text-warm-gray">
                {line.label} × {line.quantity}
              </span>
              <span className="font-medium text-earth">{formatFcfa(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-earth/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-warm-gray">À payer en ligne</dt>
            <dd className="text-lg font-bold text-forest">{formatFcfa(cart.subtotal)}</dd>
          </div>
          {wantsDelivery && deliveryFee > 0 && (
            <div className="flex justify-between text-warning">
              <dt>Livraison (à régler sur place)</dt>
              <dd className="font-medium">{formatFcfa(deliveryFee)}</dd>
            </div>
          )}
        </dl>
      </section>

      {error && (
        <p className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Création de la commande…" : "Continuer vers le paiement"}
      </Button>
    </form>
  );
}
