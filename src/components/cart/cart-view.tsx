"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ValidatedCart } from "@/lib/cart/types";
import { removeFromCart, updateCartQuantity } from "@/lib/cart/actions";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/cart/add-to-cart-button";
import { formatFcfa } from "@/lib/utils";

export function CartView({ initialCart }: { initialCart: ValidatedCart }) {
  const [cart, setCart] = useState(initialCart);
  const [pending, startTransition] = useTransition();

  function handleQty(key: string, qty: number) {
    startTransition(async () => {
      const next = await updateCartQuantity(key, qty);
      setCart(next);
    });
  }

  function handleRemove(key: string) {
    startTransition(async () => {
      const next = await removeFromCart(key);
      setCart(next);
    });
  }

  if (cart.items.length === 0) {
    return (
      <div className="rounded-2xl border border-earth/10 bg-beige/30 p-12 text-center">
        <p className="text-lg text-earth">Votre panier est vide.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link href="/billetterie">
            <Button>Voir la billetterie</Button>
          </Link>
          <Link href="/boutique">
            <Button variant="outline">Voir la boutique</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="space-y-4">
        {cart.items.map((line) => (
          <li
            key={line.key}
            className="flex flex-col gap-4 rounded-2xl border border-earth/10 bg-village-white p-4 sm:flex-row sm:items-center"
          >
            {line.imagePath && (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-beige">
                <Image src={line.imagePath} alt="" fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase text-terracotta">
                {line.itemType === "TICKET" ? "Billet" : "Produit"}
              </p>
              <h3 className="font-semibold text-earth">{line.label}</h3>
              <p className="text-sm text-warm-gray">{formatFcfa(line.unitPrice)} / unité</p>
            </div>
            <QuantityStepper
              value={line.quantity}
              max={line.maxQuantity}
              disabled={pending}
              onChange={(qty) => handleQty(line.key, qty)}
            />
            <div className="text-right">
              <p className="font-bold text-forest">{formatFcfa(line.lineTotal)}</p>
              <button
                type="button"
                onClick={() => handleRemove(line.key)}
                disabled={pending}
                className="mt-1 text-xs text-error hover:underline"
              >
                Retirer
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-2xl border border-earth/10 bg-beige/40 p-6">
        <h2 className="text-lg font-bold text-earth">Récapitulatif</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-warm-gray">Articles</dt>
            <dd className="font-medium">{cart.itemCount}</dd>
          </div>
          <div className="flex justify-between border-t border-earth/10 pt-2 text-base">
            <dt className="font-semibold text-earth">Sous-total</dt>
            <dd className="font-bold text-forest">{formatFcfa(cart.subtotal)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-warm-gray">
          Frais de livraison éventuels seront indiqués à l&apos;étape suivante (non inclus dans le paiement en ligne).
        </p>
        <Link href="/checkout" className="mt-6 block">
          <Button className="w-full" size="lg">
            Commander
          </Button>
        </Link>
      </aside>
    </div>
  );
}
