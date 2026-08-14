"use server";

import { revalidatePath } from "next/cache";
import { readRawCart, writeRawCart, clearCartCookie } from "@/lib/cart/cookie";
import type { CartItemType } from "@/lib/cart/types";
import { cartLineKey } from "@/lib/cart/types";
import { validateCart } from "@/lib/cart/validate";

function revalidateCartPaths() {
  revalidatePath("/panier");
  revalidatePath("/billetterie");
  revalidatePath("/boutique");
  revalidatePath("/", "layout");
}

export async function getCart() {
  const raw = await readRawCart();
  return validateCart(raw);
}

export async function getCartItemCount(): Promise<number> {
  const cart = await getCart();
  return cart.itemCount;
}

export async function addToCart(input: {
  itemType: CartItemType;
  refId: string;
  quantity?: number;
}) {
  const qty = Math.min(Math.max(input.quantity ?? 1, 1), 20);
  const raw = await readRawCart();
  const key = cartLineKey(input.itemType, input.refId);

  const existing = raw.items.find(
    (i) => cartLineKey(i.itemType, i.refId) === key,
  );

  const items = existing
    ? raw.items.map((i) =>
        cartLineKey(i.itemType, i.refId) === key
          ? { ...i, quantity: Math.min(i.quantity + qty, 20) }
          : i,
      )
    : [...raw.items, { itemType: input.itemType, refId: input.refId, quantity: qty }];

  await writeRawCart({ items, updatedAt: Date.now() });
  revalidateCartPaths();
  return getCart();
}

export async function updateCartQuantity(key: string, quantity: number) {
  const raw = await readRawCart();

  if (quantity < 1) {
    await writeRawCart({
      items: raw.items.filter((i) => cartLineKey(i.itemType, i.refId) !== key),
      updatedAt: Date.now(),
    });
  } else {
    await writeRawCart({
      items: raw.items.map((i) =>
        cartLineKey(i.itemType, i.refId) === key
          ? { ...i, quantity: Math.min(quantity, 20) }
          : i,
      ),
      updatedAt: Date.now(),
    });
  }

  revalidateCartPaths();
  return getCart();
}

export async function removeFromCart(key: string) {
  return updateCartQuantity(key, 0);
}

export async function clearCart() {
  await clearCartCookie();
  revalidateCartPaths();
  return { items: [], subtotal: 0, itemCount: 0 };
}
