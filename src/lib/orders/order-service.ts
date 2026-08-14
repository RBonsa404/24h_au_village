import {
  DeliveryStatus,
  ItemType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  TicketStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ValidatedCart } from "@/lib/cart/types";
import { getPaymentProvider } from "@/lib/payment/payment-manager";
import {
  generateOrderNumber,
  generateReceiptNumber,
  generateTicketCode,
  signTicketVerification,
} from "@/lib/ticket/verification";
import { isTicketOnSale, ticketAvailableQuantity } from "@/lib/catalog/availability";
import type { CheckoutInput } from "@/lib/validators/checkout";
import { generateOrderDocuments } from "@/lib/pdf/document-service";
import { normalizeBurkinaPhone } from "@/lib/validators/checkout";

const ORDER_TTL_MINUTES = 15;

async function pendingTicketQty(ticketTypeId: string, tx: Prisma.TransactionClient) {
  const agg = await tx.orderItem.aggregate({
    where: {
      ticketTypeId,
      order: { status: OrderStatus.PENDING_PAYMENT },
    },
    _sum: { quantity: true },
  });
  return agg._sum.quantity ?? 0;
}

async function pendingProductQty(productId: string, tx: Prisma.TransactionClient) {
  const agg = await tx.orderItem.aggregate({
    where: {
      productId,
      order: { status: OrderStatus.PENDING_PAYMENT },
    },
    _sum: { quantity: true },
  });
  return agg._sum.quantity ?? 0;
}

/** Re-valide le panier avec les réservations en cours (commandes pending). */
export async function assertCartAvailable(cart: ValidatedCart) {
  for (const line of cart.items) {
    if (line.itemType === "TICKET") {
      const ticket = await prisma.ticketType.findUnique({ where: { id: line.refId } });
      if (!ticket || !isTicketOnSale(ticket.isActive, ticket.saleStartsAt, ticket.saleEndsAt)) {
        throw new Error(`Le billet « ${line.label} » n'est plus disponible.`);
      }
      const pending = await pendingTicketQty(ticket.id, prisma);
      const available = ticketAvailableQuantity(ticket.quota, ticket.soldCount) - pending;
      if (line.quantity > available) {
        throw new Error(`Stock insuffisant pour « ${line.label} » (${available} restant(s)).`);
      }
    } else {
      const product = await prisma.product.findUnique({ where: { id: line.refId } });
      if (!product?.isActive) {
        throw new Error(`Le produit « ${line.label} » n'est plus disponible.`);
      }
      const pending = await pendingProductQty(product.id, prisma);
      const available = product.stock - pending;
      if (line.quantity > available) {
        throw new Error(`Stock insuffisant pour « ${line.label} » (${available} restant(s)).`);
      }
    }
  }
}

export async function createOrderFromCheckout(
  cart: ValidatedCart,
  input: CheckoutInput,
) {
  if (cart.items.length === 0) {
    throw new Error("Panier vide.");
  }

  await assertCartAvailable(cart);

  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) return existing;

  const phone = normalizeBurkinaPhone(input.phone)!;
  let deliveryFee = 0;
  let deliveryZoneId: string | null = null;

  if (input.wantsDelivery && input.deliveryZoneId) {
    const zone = await prisma.deliveryZone.findFirst({
      where: { id: input.deliveryZoneId, isActive: true },
    });
    if (!zone) throw new Error("Zone de livraison invalide.");
    deliveryFee = zone.fee;
    deliveryZoneId = zone.id;
  }

  const expiresAt = new Date(Date.now() + ORDER_TTL_MINUTES * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    const orderCount = await tx.order.count();
    const orderNumber = generateOrderNumber(orderCount + 1);

    const order = await tx.order.create({
      data: {
        orderNumber,
        firstName: input.firstName,
        lastName: input.lastName,
        phone,
        residenceZone: input.residenceZone,
        email: input.email || null,
        wantsDelivery: input.wantsDelivery,
        deliveryZoneId,
        deliveryFeeIndicative: deliveryFee,
        subtotalAmount: cart.subtotal,
        totalPaidOnline: cart.subtotal,
        status: OrderStatus.PENDING_PAYMENT,
        deliveryStatus: input.wantsDelivery ? DeliveryStatus.PENDING : DeliveryStatus.NOT_APPLICABLE,
        idempotencyKey: input.idempotencyKey,
        expiresAt,
        items: {
          create: cart.items.map((line) => ({
            itemType: line.itemType === "TICKET" ? ItemType.TICKET : ItemType.PRODUCT,
            ticketTypeId: line.itemType === "TICKET" ? line.refId : null,
            productId: line.itemType === "PRODUCT" ? line.refId : null,
            label: line.label,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          })),
        },
      },
      include: { items: true },
    });

    return order;
  });
}

export async function initiateOrderPayment(orderId: string, method: PaymentMethod) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Commande introuvable.");
  if (order.status !== OrderStatus.PENDING_PAYMENT) {
    throw new Error("Cette commande ne peut plus être payée.");
  }
  if (order.expiresAt && order.expiresAt < new Date()) {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });
    throw new Error("Commande expirée. Veuillez recommencer.");
  }

  const provider = getPaymentProvider();
  const session = await provider.initiatePayment({
    orderId: order.id,
    amount: order.totalPaidOnline,
    method,
    customerPhone: order.phone,
    idempotencyKey: order.idempotencyKey ?? undefined,
  });

  await prisma.transaction.create({
    data: {
      orderId: order.id,
      provider: provider.name,
      providerRef: session.sessionId,
      method,
      status: PaymentStatus.INITIATED,
      amount: order.totalPaidOnline,
      metadata: { sessionId: session.sessionId },
    },
  });

  return session;
}

export async function finalizeOrderPayment(
  sessionId: string,
  options?: { simulateFailure?: boolean },
) {
  const provider = getPaymentProvider();
  const result = await provider.confirmPayment(sessionId, options);

  const txRecord = await prisma.transaction.findFirst({
    where: { providerRef: sessionId },
    include: {
      order: { include: { items: true } },
    },
  });

  if (!txRecord) {
    throw new Error("Transaction introuvable.");
  }

  if (txRecord.status !== PaymentStatus.INITIATED) {
    return { order: txRecord.order, result, alreadyProcessed: true };
  }

  if (!result.success) {
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: txRecord.id },
        data: {
          status: PaymentStatus.FAILED,
          providerRef: result.providerRef ?? sessionId,
          completedAt: new Date(),
          metadata: (result.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      }),
      prisma.order.update({
        where: { id: txRecord.orderId },
        data: { status: OrderStatus.CANCELLED },
      }),
    ]);
    return { order: txRecord.order, result, alreadyProcessed: false };
  }

  const order = await prisma.$transaction(async (tx) => {
    await tx.transaction.update({
      where: { id: txRecord.id },
      data: {
        status: PaymentStatus.SUCCESS,
        providerRef: result.providerRef ?? sessionId,
        completedAt: new Date(),
        metadata: (result.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });

    for (const item of txRecord.order.items) {
      if (item.itemType === ItemType.TICKET && item.ticketTypeId) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { soldCount: { increment: item.quantity } },
        });
        for (let i = 0; i < item.quantity; i++) {
          const ticketCode = generateTicketCode();
          await tx.ticket.create({
            data: {
              orderItemId: item.id,
              ticketCode,
              verificationHash: signTicketVerification(ticketCode),
              holderName: `${txRecord.order.firstName} ${txRecord.order.lastName}`,
              ticketTypeName: item.label,
              status: TicketStatus.VALID,
            },
          });
        }
      }
      if (item.itemType === ItemType.PRODUCT && item.productId) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stock < item.quantity) {
          throw new Error(`Stock épuisé pour ${item.label}`);
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    const receiptCount = await tx.receipt.count();
    const receiptNumber = generateReceiptNumber(receiptCount + 1);

    await tx.receipt.create({
      data: {
        orderId: txRecord.orderId,
        receiptNumber,
      },
    });

    return tx.order.update({
      where: { id: txRecord.orderId },
      data: { status: OrderStatus.PAID, paidAt: new Date() },
      include: {
        items: { include: { tickets: true } },
        receipt: true,
      },
    });
  });

  try {
    await generateOrderDocuments(order.id);
  } catch (err) {
    console.error("[pdf] Échec génération documents commande", order.id, err);
  }

  return { order, result, alreadyProcessed: false };
}
