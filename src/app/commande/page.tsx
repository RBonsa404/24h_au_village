"use client";

import { useState } from "react";
import Link from "next/link";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type LookupResult = {
  orderId: string;
  orderNumber: string;
  receiptNumber: string | null;
  token: string;
  tickets: { ticketCode: string; ticketTypeName: string }[];
};

export default function CommandePage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/orders/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: form.get("orderNumber"),
        phone: form.get("phone"),
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Commande introuvable.");
      return;
    }
    setResult(data as LookupResult);
  }

  return (
    <PageShell>
      <PageHero
        label="Espace client"
        title="Récupérer ma commande"
        description="Saisissez votre numéro de commande et le téléphone utilisé lors du paiement."
        compact
      />
      <PageContent size="sm">
        <Card className="card-elevated border-earth/8">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="orderNumber" className="text-sm font-medium text-earth">
                N° de commande
              </label>
              <Input
                id="orderNumber"
                name="orderNumber"
                required
                placeholder="24HV-2026-00001"
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-medium text-earth">
                Téléphone
              </label>
              <Input
                id="phone"
                name="phone"
                required
                type="tel"
                placeholder="+226 70 12 34 56"
                className="mt-1"
              />
            </div>
            {error && <p className="text-sm text-error">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Recherche…" : "Afficher les téléchargements"}
            </Button>
          </form>
        </Card>

        {result && (
          <Card className="card-elevated mt-8 border-success/20 bg-success/5">
            <p className="font-mono text-sm font-semibold text-earth">{result.orderNumber}</p>
            {result.receiptNumber && (
              <p className="mt-1 text-xs text-warm-gray">Reçu {result.receiptNumber}</p>
            )}
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={`/api/orders/${result.orderId}/receipt?token=${encodeURIComponent(result.token)}`}
                download
              >
                <Button type="button" className="w-full">
                  Télécharger le reçu
                </Button>
              </a>
              {result.tickets.map((t) => (
                <a
                  key={t.ticketCode}
                  href={`/api/tickets/${t.ticketCode}/pdf?token=${encodeURIComponent(result.token)}`}
                  download
                >
                  <Button type="button" variant="secondary" className="w-full">
                    Billet — {t.ticketTypeName}
                  </Button>
                </a>
              ))}
            </div>
          </Card>
        )}

        <Link href="/" className="mt-8 inline-block text-sm text-forest transition hover:text-forest-600">
          ← Retour à l&apos;accueil
        </Link>
      </PageContent>
    </PageShell>
  );
}
