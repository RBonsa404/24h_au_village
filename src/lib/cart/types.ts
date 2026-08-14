export type CartItemType = "TICKET" | "PRODUCT";

export type CartLineInput = {
  itemType: CartItemType;
  refId: string;
  quantity: number;
};

export type RawCart = {
  items: CartLineInput[];
  updatedAt: number;
};

export type ValidatedCartLine = {
  key: string;
  itemType: CartItemType;
  refId: string;
  label: string;
  description?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  maxQuantity: number;
  imagePath?: string | null;
  category?: string;
};

export type ValidatedCart = {
  items: ValidatedCartLine[];
  subtotal: number;
  itemCount: number;
};

export function cartLineKey(itemType: CartItemType, refId: string): string {
  return `${itemType}:${refId}`;
}

export const CART_COOKIE_NAME = "24hv_cart";
export const CART_MAX_AGE_SEC = 2 * 60 * 60; // 2 h
