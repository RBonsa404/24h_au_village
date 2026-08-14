import { prisma } from "@/lib/prisma";
import { generateReceiptPdf } from "./generate-receipt";
import { generateTicketPdf } from "./generate-ticket";
import {
  ensureStorageDirs,
  receiptRelativePath,
  ticketRelativePath,
} from "./storage";

/**
 * Génère les PDF reçu + billets immédiatement après paiement.
 * Les chemins sont persistés en base pour téléchargement et admin.
 */
export async function generateOrderDocuments(orderId: string) {
  await ensureStorageDirs();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { tickets: true } },
      receipt: true,
    },
  });

  if (!order?.receipt) {
    throw new Error(`Commande ${orderId} introuvable ou sans reçu.`);
  }

  await generateReceiptPdf(order);
  await prisma.receipt.update({
    where: { orderId },
    data: { pdfPath: receiptRelativePath(orderId) },
  });

  const allTickets = order.items.flatMap((i) => i.tickets);

  for (const ticket of allTickets) {
    await generateTicketPdf(ticket);
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { pdfPath: ticketRelativePath(ticket.ticketCode) },
    });
  }

  return {
    receiptPath: receiptRelativePath(orderId),
    ticketPaths: allTickets.map((t) => ticketRelativePath(t.ticketCode)),
  };
}

/** Régénère les PDF si le fichier manque (récupération admin). */
export async function ensureOrderDocuments(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { receipt: true, items: { include: { tickets: true } } },
  });
  if (!order?.receipt) throw new Error("Commande introuvable.");

  const needsReceipt = !order.receipt.pdfPath;
  const needsTickets = order.items.some((i) =>
    i.tickets.some((t) => !t.pdfPath),
  );

  if (needsReceipt || needsTickets) {
    return generateOrderDocuments(orderId);
  }

  return {
    receiptPath: order.receipt.pdfPath!,
    ticketPaths: order.items.flatMap((i) =>
      i.tickets.map((t) => t.pdfPath!).filter(Boolean),
    ),
  };
}
