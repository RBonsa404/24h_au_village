"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { DeliveryStatus, OrderStatus } from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit/logger";
import { auth } from "@/lib/auth/config";
import { canViewOrders } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

function getClientIp(headerStore: Headers): string {
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown"
  );
}

export async function updateOrderDeliveryStatus(
  orderId: string,
  deliveryStatus: DeliveryStatus,
) {
  const session = await auth();
  if (!canViewOrders(session?.user?.role)) {
    return { error: "Accès refusé." };
  }

  if (![DeliveryStatus.PENDING, DeliveryStatus.DELIVERED, DeliveryStatus.NOT_APPLICABLE].includes(deliveryStatus)) {
    return { error: "Statut invalide." };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== OrderStatus.PAID) {
    return { error: "Commande introuvable." };
  }

  if (!order.wantsDelivery && deliveryStatus !== DeliveryStatus.NOT_APPLICABLE) {
    return { error: "Cette commande n'inclut pas de livraison." };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { deliveryStatus },
  });

  const headerStore = await headers();
  await writeAuditLog({
    userId: session!.user!.id,
    action: "DELIVERY_STATUS_UPDATED",
    entity: "order",
    entityId: orderId,
    oldValues: { deliveryStatus: order.deliveryStatus },
    newValues: { deliveryStatus },
    ipAddress: getClientIp(headerStore),
  });

  revalidatePath("/admin/orders");
  revalidatePath("/admin/dashboard");
  return { success: true };
}
