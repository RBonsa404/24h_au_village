import fs from "fs";
import PDFDocument from "pdfkit";
import { LOGO_WATERMARK } from "./storage";

type PdfDoc = InstanceType<typeof PDFDocument>;

/** Couleurs charte — 24H AU VILLAGE */
export const PDF_COLORS = {
  forest: "#2E7D32",
  earth: "#5D4037",
  gold: "#F4B942",
  warmGray: "#8D7B6E",
  villageWhite: "#FAF7F2",
} as const;

export function drawWatermark(doc: PdfDoc) {
  if (!fs.existsSync(LOGO_WATERMARK)) return;

  const pageW = doc.page.width;
  const pageH = doc.page.height;
  const size = Math.min(pageW, pageH) * 0.55;

  doc.save();
  doc.opacity(0.1);
  doc.image(LOGO_WATERMARK, (pageW - size) / 2, (pageH - size) / 2, {
    fit: [size, size],
    align: "center",
    valign: "center",
  });
  doc.opacity(1);
  doc.restore();
}

export function drawHeaderBand(doc: PdfDoc, title: string) {
  doc
    .rect(0, 0, doc.page.width, 72)
    .fill(PDF_COLORS.forest);

  doc
    .fillColor(PDF_COLORS.villageWhite)
    .fontSize(20)
    .font("Helvetica-Bold")
    .text("24H AU VILLAGE", 40, 22, { continued: false });

  doc
    .fontSize(11)
    .font("Helvetica")
    .fillColor(PDF_COLORS.gold)
    .text(title, 40, 46);

  doc.fillColor(PDF_COLORS.earth);
  doc.y = 96;
}

export function formatPdfDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Ouagadougou",
  }).format(date);
}
