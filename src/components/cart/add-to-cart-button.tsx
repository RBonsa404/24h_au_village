"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart/actions";
import type { CartItemType } from "@/lib/cart/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AddToCartButtonProps {
  itemType: CartItemType;
  refId: string;
  maxQuantity: number;
  disabled?: boolean;
  label?: string;
}

export function AddToCartButton({
  itemType,
  refId,
  maxQuantity,
  disabled,
  label = "Ajouter au panier",
}: AddToCartButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleAdd() {
    startTransition(async () => {
      await addToCart({ itemType, refId, quantity: 1 });
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      size="sm"
      disabled={pending || disabled || maxQuantity <= 0}
      onClick={handleAdd}
    >
      {maxQuantity <= 0 ? "Indisponible" : pending ? "Ajout…" : label}
    </Button>
  );
}

export function QuantityStepper({
  value,
  max,
  onChange,
  disabled,
}: {
  value: number;
  max: number;
  onChange: (qty: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        aria-label="Diminuer"
      >
        −
      </Button>
      <Input
        type="number"
        min={1}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Math.min(max, Math.max(1, Number(e.target.value) || 1)))}
        className="w-16 text-center"
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="Augmenter"
      >
        +
      </Button>
    </div>
  );
}
