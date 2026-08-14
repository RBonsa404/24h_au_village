import crypto from "crypto";
import type { Order } from "@/generated/prisma/client";
import { normalizeBurkinaPhone } from "@/lib/validators/checkout";

const TOKEN_TTL_MS = 48 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.TICKET_HMAC_SECRET;
  if (!secret) throw new Error("Secret de signature manquant.");
  return secret;
}

export function createOrderAccessToken(orderId: string, phone: string): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(`${orderId}|${phone}|${exp}`)
    .digest("base64url");
  return Buffer.from(JSON.stringify({ exp, sig })).toString("base64url");
}

export function verifyOrderAccessToken(
  orderId: string,
  phone: string,
  token: string,
): boolean {
  try {
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString()) as {
      exp: number;
      sig: string;
    };
    if (Date.now() > parsed.exp) return false;
    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(`${orderId}|${phone}|${parsed.exp}`)
      .digest("base64url");
    const a = Buffer.from(parsed.sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function verifyOrderDownloadAccess(
  order: Pick<Order, "id" | "phone">,
  params: { phone?: string | null; token?: string | null },
): boolean {
  if (params.token && verifyOrderAccessToken(order.id, order.phone, params.token)) {
    return true;
  }
  if (!params.phone) return false;
  const normalized = normalizeBurkinaPhone(params.phone);
  return normalized === order.phone;
}
