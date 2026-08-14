"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { PaymentMethod } from "@/generated/prisma/client";
import { clearCart, getCart } from "@/lib/cart/actions";
import {
  assertCartAvailable,
  createOrderFromCheckout,
  finalizeOrderPayment,
  initiateOrderPayment,
} from "@/lib/orders/order-service";
import { checkoutRateLimitKey, checkRateLimit } from "@/lib/security/rate-limit";
import { checkoutSchema, paymentMethodSchema } from "@/lib/validators/checkout";

function getClientIp(headerStore: Headers): string {
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown"
  );
}

export async function submitCheckout(formData: FormData) {
  const headerStore = await headers();
  const ip = getClientIp(headerStore);
  const limit = Number(process.env.RATE_LIMIT_CHECKOUT ?? 10);

  const rate = checkRateLimit(checkoutRateLimitKey(ip), limit, 60_000);
  if (!rate.allowed) {
    return {
      error: `Trop de tentatives. Réessayez dans ${rate.retryAfterSec} secondes.`,
    };
  }

  const raw = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    residenceZone: formData.get("residenceZone"),
    email: formData.get("email") || "",
    wantsDelivery: formData.get("wantsDelivery") === "on",
    deliveryZoneId: (formData.get("deliveryZoneId") as string) || undefined,
    idempotencyKey: formData.get("idempotencyKey"),
    website: formData.get("website") || "",
  };

  if (raw.website) {
    return { error: "Requête refusée." };
  }

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "Données invalides." };
  }

  const cart = await getCart();
  if (cart.items.length === 0) {
    return { error: "Votre panier est vide." };
  }

  let orderId: string;
  try {
    await assertCartAvailable(cart);
    const order = await createOrderFromCheckout(cart, parsed.data);
    orderId = order.id;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur lors de la commande.";
    return { error: message };
  }

  await clearCart();
  revalidatePath("/panier");
  redirect(`/checkout/paiement?orderId=${orderId}`);
}

export async function startPayment(orderId: string, methodRaw: string) {
  const headerStore = await headers();
  const ip = getClientIp(headerStore);
  const rate = checkRateLimit(`pay:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return { error: `Trop de tentatives. Réessayez dans ${rate.retryAfterSec} s.` };
  }

  const methodParsed = paymentMethodSchema.safeParse(methodRaw);
  if (!methodParsed.success) {
    return { error: "Moyen de paiement invalide." };
  }

  let redirectUrl: string;
  try {
    const method = methodParsed.data as PaymentMethod;
    const session = await initiateOrderPayment(orderId, method);
    redirectUrl = session.redirectUrl ?? `/checkout/paiement/${session.sessionId}`;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Impossible de démarrer le paiement.";
    return { error: message };
  }

  redirect(redirectUrl);
}

export async function confirmPaymentAction(
  sessionId: string,
  simulateFailure?: boolean,
) {
  let confirmationPath: string | null = null;
  try {
    const { order, result } = await finalizeOrderPayment(sessionId, { simulateFailure });
    if (!result.success) {
      return { error: result.message ?? "Paiement échoué.", orderNumber: order.orderNumber };
    }
    confirmationPath = `/checkout/confirmation/${order.id}`;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Erreur de confirmation.";
    return { error: message };
  }

  redirect(confirmationPath!);
}

export async function getDeliveryZones() {
  const { prisma } = await import("@/lib/prisma");
  return prisma.deliveryZone.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}
