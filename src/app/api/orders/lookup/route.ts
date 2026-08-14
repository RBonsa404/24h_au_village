import { NextResponse } from "next/server";
import { z } from "zod";
import { OrderStatus } from "@/generated/prisma/client";
import { createOrderAccessToken } from "@/lib/orders/download-access";
import { prisma } from "@/lib/prisma";
import { normalizeBurkinaPhone } from "@/lib/validators/checkout";

const lookupSchema = z.object({
  orderNumber: z.string().trim().min(3),
  phone: z.string().trim().min(8),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const phone = normalizeBurkinaPhone(parsed.data.phone);
  if (!phone) {
    return NextResponse.json({ error: "Numéro de téléphone invalide." }, { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: {
      orderNumber: parsed.data.orderNumber.trim(),
      phone,
      status: OrderStatus.PAID,
    },
    include: {
      receipt: true,
      items: { include: { tickets: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Aucune commande payée trouvée." }, { status: 404 });
  }

  const token = createOrderAccessToken(order.id, phone);
  const tickets = order.items.flatMap((i) =>
    i.tickets.map((t) => ({
      ticketCode: t.ticketCode,
      ticketTypeName: t.ticketTypeName,
    })),
  );

  return NextResponse.json({
    orderId: order.id,
    orderNumber: order.orderNumber,
    receiptNumber: order.receipt?.receiptNumber ?? null,
    token,
    tickets,
  });
}
