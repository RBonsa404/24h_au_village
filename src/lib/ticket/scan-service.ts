import {
  OrderStatus,
  TicketStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeTicketCode } from "@/lib/ticket/normalize";
import { verifyTicketHash } from "@/lib/ticket/verification";

export type ScanOutcome = "accepted" | "already_used" | "rejected";

export type ScanTicketResult = {
  outcome: ScanOutcome;
  message: string;
  ticket?: {
    code: string;
    holderName: string;
    ticketTypeName: string;
    status: TicketStatus;
    usedAt?: Date | null;
    scannedByName?: string | null;
  };
};

export async function scanTicket(
  rawCode: string,
  scannedByUserId: string,
): Promise<ScanTicketResult> {
  const ticketCode = normalizeTicketCode(rawCode);
  if (!ticketCode || ticketCode.length < 6) {
    return { outcome: "rejected", message: "Code billet invalide." };
  }

  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode },
    include: {
      scannedBy: { select: { name: true } },
      orderItem: {
        include: { order: { select: { status: true } } },
      },
    },
  });

  if (!ticket) {
    return { outcome: "rejected", message: "Billet introuvable." };
  }

  if (!verifyTicketHash(ticket.ticketCode, ticket.verificationHash)) {
    return { outcome: "rejected", message: "Billet non authentique (hash invalide)." };
  }

  if (ticket.orderItem.order.status !== OrderStatus.PAID) {
    return { outcome: "rejected", message: "Commande associée non payée." };
  }

  if (ticket.status === TicketStatus.CANCELLED) {
    return { outcome: "rejected", message: "Billet annulé." };
  }

  if (ticket.status === TicketStatus.USED) {
    return {
      outcome: "already_used",
      message: "Billet déjà utilisé.",
      ticket: {
        code: ticket.ticketCode,
        holderName: ticket.holderName,
        ticketTypeName: ticket.ticketTypeName,
        status: ticket.status,
        usedAt: ticket.usedAt,
        scannedByName: ticket.scannedBy?.name ?? null,
      },
    };
  }

  const updated = await prisma.ticket.updateMany({
    where: { id: ticket.id, status: TicketStatus.VALID },
    data: {
      status: TicketStatus.USED,
      usedAt: new Date(),
      scannedById: scannedByUserId,
    },
  });

  if (updated.count === 0) {
    const refreshed = await prisma.ticket.findUnique({
      where: { id: ticket.id },
      include: { scannedBy: { select: { name: true } } },
    });
    return {
      outcome: "already_used",
      message: "Billet déjà utilisé (scan simultané).",
      ticket: refreshed
        ? {
            code: refreshed.ticketCode,
            holderName: refreshed.holderName,
            ticketTypeName: refreshed.ticketTypeName,
            status: refreshed.status,
            usedAt: refreshed.usedAt,
            scannedByName: refreshed.scannedBy?.name ?? null,
          }
        : undefined,
    };
  }

  return {
    outcome: "accepted",
    message: "Entrée autorisée.",
    ticket: {
      code: ticket.ticketCode,
      holderName: ticket.holderName,
      ticketTypeName: ticket.ticketTypeName,
      status: TicketStatus.USED,
      usedAt: new Date(),
    },
  };
}

export async function getRecentScans(limit = 25) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  return prisma.ticket.findMany({
    where: {
      status: TicketStatus.USED,
      usedAt: { gte: startOfDay },
    },
    orderBy: { usedAt: "desc" },
    take: limit,
    include: {
      scannedBy: { select: { name: true } },
    },
  });
}

export async function getScanStats() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [scannedToday, validRemaining] = await Promise.all([
    prisma.ticket.count({
      where: { status: TicketStatus.USED, usedAt: { gte: startOfDay } },
    }),
    prisma.ticket.count({
      where: {
        status: TicketStatus.VALID,
        orderItem: { order: { status: OrderStatus.PAID } },
      },
    }),
  ]);

  return { scannedToday, validRemaining };
}
