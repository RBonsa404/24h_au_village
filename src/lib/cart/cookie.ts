import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { RawCart } from "./types";
import { CART_COOKIE_NAME, CART_MAX_AGE_SEC } from "./types";

function getCartSecret(): string {
  const secret = process.env.CART_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("CART_SECRET ou NEXTAUTH_SECRET requis.");
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getCartSecret()).update(payload).digest("base64url");
}

function encodeCart(cart: RawCart): string {
  const payload = Buffer.from(JSON.stringify(cart)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decodeCart(value: string): RawCart | null {
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  try {
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;
  } catch {
    return null;
  }

  try {
    const cart = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as RawCart;
    if (!Array.isArray(cart.items)) return null;
    if (Date.now() - cart.updatedAt > CART_MAX_AGE_SEC * 1000) return null;
    return cart;
  } catch {
    return null;
  }
}

export async function readRawCart(): Promise<RawCart> {
  const jar = await cookies();
  const value = jar.get(CART_COOKIE_NAME)?.value;
  if (!value) return { items: [], updatedAt: Date.now() };
  return decodeCart(value) ?? { items: [], updatedAt: Date.now() };
}

export async function writeRawCart(cart: RawCart): Promise<void> {
  const jar = await cookies();
  jar.set(CART_COOKIE_NAME, encodeCart({ ...cart, updatedAt: Date.now() }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: CART_MAX_AGE_SEC,
    path: "/",
  });
}

export async function clearCartCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(CART_COOKIE_NAME);
}
