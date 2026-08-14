import { OrderStatus, PaymentStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { SalesDateRange } from "./sales-queries";

function escapeCsv(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCsvDate(date: Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Africa/Ouagadougou",
  }).format(date);
}

const ORDER_HEADERS = [
  "N° commande",
  "N° reçu",
  "Date paiement",
  "Prénom",
  "Nom",
  "Téléphone",
  "Email",
  "Zone habitation",
  "Livraison",
  "Statut livraison",
  "Frais livraison indicatifs (FCFA)",
  "Sous-total (FCFA)",
  "Montant payé en ligne (FCFA)",
  "Moyen de paiement",
  "Articles",
] as const;

const ITEM_HEADERS = [
  "N° commande",
  "Date paiement",
  "Type",
  "Article",
  "Quantité",
  "Prix unitaire (FCFA)",
  "Total ligne (FCFA)",
  "Client",
  "Téléphone",
] as const;

export async function buildSalesOrdersCsv(range?: SalesDateRange): Promise<string> {
  const orders = await prisma.order.findMany({
    where: {
      status: OrderStatus.PAID,
      ...(range?.from || range?.to
        ? {
            paidAt: {
              ...(range.from ? { gte: range.from } : {}),
              ...(range.to ? { lte: range.to } : {}),
            },
          }
        : {}),
    },
    orderBy: { paidAt: "asc" },
    include: {
      receipt: true,
      items: true,
      transactions: {
        where: { status: PaymentStatus.SUCCESS },
        take: 1,
        orderBy: { completedAt: "desc" },
      },
    },
  });

  const rows = orders.map((order) => {
    const itemsSummary = order.items
      .map((i) => `${i.label} ×${i.quantity}`)
      .join(" | ");
    const method = order.transactions[0]?.method ?? "";
    return [
      order.orderNumber,
      order.receipt?.receiptNumber ?? "",
      formatCsvDate(order.paidAt),
      order.firstName,
      order.lastName,
      order.phone,
      order.email ?? "",
      order.residenceZone,
      order.wantsDelivery ? "Oui" : "Non",
      order.deliveryStatus,
      order.deliveryFeeIndicative,
      order.subtotalAmount,
      order.totalPaidOnline,
      method,
      itemsSummary,
    ]
      .map(escapeCsv)
      .join(";");
  });

  return [ORDER_HEADERS.join(";"), ...rows].join("\r\n");
}

export async function buildSalesItemsCsv(range?: SalesDateRange): Promise<string> {
  const items = await prisma.orderItem.findMany({
    where: {
      order: {
        status: OrderStatus.PAID,
        ...(range?.from || range?.to
          ? {
              paidAt: {
                ...(range.from ? { gte: range.from } : {}),
                ...(range.to ? { lte: range.to } : {}),
              },
            }
          : {}),
      },
    },
    orderBy: { order: { paidAt: "asc" } },
    include: {
      order: { select: { orderNumber: true, paidAt: true, firstName: true, lastName: true, phone: true } },
    },
  });

  const rows = items.map((item) =>
    [
      item.order.orderNumber,
      formatCsvDate(item.order.paidAt),
      item.itemType,
      item.label,
      item.quantity,
      item.unitPrice,
      item.lineTotal,
      `${item.order.firstName} ${item.order.lastName}`,
      item.order.phone,
    ]
      .map(escapeCsv)
      .join(";"),
  );

  return [ITEM_HEADERS.join(";"), ...rows].join("\r\n");
}

/** Préfixe BOM UTF-8 pour ouverture correcte dans Excel. */
export function csvWithBom(content: string): string {
  return `\uFEFF${content}`;
}
