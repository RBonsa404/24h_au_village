import fs from "fs/promises";
import PDFDocument from "pdfkit";
import type { Order, OrderItem, Receipt } from "@/generated/prisma/client";
import { drawHeaderBand, drawWatermark, formatPdfDate, PDF_COLORS } from "./brand";
import { receiptFilePath } from "./storage";

type ReceiptOrder = Order & {
  items: OrderItem[];
  receipt: Receipt | null;
};

function formatFcfaPdf(amount: number): string {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export async function generateReceiptPdf(order: ReceiptOrder): Promise<string> {
  if (!order.receipt) throw new Error("Reçu manquant pour la commande.");

  const filePath = receiptFilePath(order.id);
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  drawWatermark(doc);
  drawHeaderBand(doc, "REÇU DE PAIEMENT");

  doc
    .fontSize(10)
    .fillColor(PDF_COLORS.warmGray)
    .text(`N° reçu : ${order.receipt.receiptNumber}`, { align: "right" });
  doc.text(`N° commande : ${order.orderNumber}`, { align: "right" });
  doc.text(`Date : ${formatPdfDate(order.paidAt ?? new Date())}`, { align: "right" });

  doc.moveDown(1.5);
  doc.fontSize(12).fillColor(PDF_COLORS.earth).font("Helvetica-Bold").text("Client");
  doc.font("Helvetica").fontSize(11);
  doc.text(`${order.firstName} ${order.lastName}`);
  doc.text(order.phone);
  doc.text(`Zone : ${order.residenceZone}`);
  if (order.email) doc.text(`Email : ${order.email}`);

  doc.moveDown();
  doc.font("Helvetica-Bold").fontSize(12).text("Détail");
  doc.moveDown(0.3);

  doc.font("Helvetica").fontSize(10);
  for (const item of order.items) {
    doc.text(
      `${item.label}  ×  ${item.quantity}     ${formatFcfaPdf(item.lineTotal)}`,
    );
  }

  doc.moveDown();
  doc
    .strokeColor(PDF_COLORS.gold)
    .lineWidth(1)
    .moveTo(40, doc.y)
    .lineTo(doc.page.width - 40, doc.y)
    .stroke();

  doc.moveDown(0.8);
  doc.font("Helvetica-Bold").fontSize(13);
  doc.text(`Montant payé en ligne : ${formatFcfaPdf(order.totalPaidOnline)}`);

  if (order.wantsDelivery && order.deliveryFeeIndicative > 0) {
    doc.moveDown(0.5);
    doc.font("Helvetica").fontSize(10).fillColor(PDF_COLORS.warmGray);
    doc.text(
      `Frais de livraison indicatifs (à régler au livreur) : ${formatFcfaPdf(order.deliveryFeeIndicative)}`,
    );
  }

  doc.moveDown(2);
  doc.fontSize(9).fillColor(PDF_COLORS.warmGray);
  doc.text(
    "Ce document constitue une preuve de paiement pour l'association APPART — 24H AU VILLAGE. " +
      "Conservez-le pour retirer vos articles ou valider votre entrée le jour J.",
    { align: "center" },
  );

  doc.end();
  const buffer = await finished;
  await fs.writeFile(filePath, buffer);
  return filePath;
}
