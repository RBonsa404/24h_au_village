import fs from "fs/promises";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import type { Ticket } from "@/generated/prisma/client";
import { drawWatermark, formatPdfDate, PDF_COLORS } from "./brand";
import { ticketFilePath } from "./storage";

const EVENT_LABEL = "24H AU VILLAGE — APPART";
const EVENT_DATE_LABEL = "Édition 2026 — Ouagadougou, Burkina Faso";

export async function generateTicketPdf(ticket: Ticket): Promise<string> {
  const filePath = ticketFilePath(ticket.ticketCode);
  const doc = new PDFDocument({ size: "A5", layout: "landscape", margin: 28 });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  drawWatermark(doc);

  doc
    .rect(0, 0, doc.page.width, 56)
    .fill(PDF_COLORS.forest);

  doc
    .fillColor(PDF_COLORS.villageWhite)
    .fontSize(16)
    .font("Helvetica-Bold")
    .text(EVENT_LABEL, 28, 14);

  doc
    .fontSize(9)
    .font("Helvetica")
    .fillColor(PDF_COLORS.gold)
    .text(EVENT_DATE_LABEL, 28, 36);

  doc.fillColor(PDF_COLORS.earth);
  doc.y = 72;

  const qrPayload = ticket.ticketCode;
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: 280,
    color: { dark: PDF_COLORS.earth, light: "#FFFFFF" },
  });
  const qrBuffer = Buffer.from(qrDataUrl.split(",")[1]!, "base64");

  const qrSize = 130;
  const qrX = doc.page.width - qrSize - 28;
  doc.image(qrBuffer, qrX, 72, { width: qrSize, height: qrSize });

  doc.font("Helvetica-Bold").fontSize(14).text("BILLET D'ENTRÉE", 28, 72);
  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(11);
  doc.text(`Titulaire : ${ticket.holderName}`);
  doc.text(`Type : ${ticket.ticketTypeName}`);
  doc.moveDown(0.5);
  doc.font("Helvetica-Bold").fontSize(12).fillColor(PDF_COLORS.forest);
  doc.text(`Code : ${ticket.ticketCode}`);
  doc.fillColor(PDF_COLORS.earth);
  doc.moveDown(0.5);
  doc.fontSize(8).fillColor(PDF_COLORS.warmGray);
  doc.text(`Vérification : ${ticket.verificationHash.slice(0, 24)}…`, {
    width: qrX - 40,
  });
  doc.text(`Émis le : ${formatPdfDate(ticket.createdAt)}`, { width: qrX - 40 });

  doc.moveDown(2);
  doc
    .fontSize(8)
    .fillColor(PDF_COLORS.warmGray)
    .text(
      "Présentez ce billet (QR ou code) à l'entrée. Toute reproduction frauduleuse est passible de poursuites.",
      28,
      doc.page.height - 36,
      { width: doc.page.width - 56, align: "center" },
    );

  doc.end();
  const buffer = await finished;
  await fs.writeFile(filePath, buffer);
  return filePath;
}
