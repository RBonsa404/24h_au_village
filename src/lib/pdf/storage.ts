import fs from "fs/promises";
import path from "path";

export const STORAGE_ROOT = path.join(process.cwd(), "storage");
export const RECEIPTS_DIR = path.join(STORAGE_ROOT, "receipts");
export const TICKETS_DIR = path.join(STORAGE_ROOT, "tickets");

export async function ensureStorageDirs() {
  await fs.mkdir(RECEIPTS_DIR, { recursive: true });
  await fs.mkdir(TICKETS_DIR, { recursive: true });
}

export function receiptFilePath(orderId: string): string {
  return path.join(RECEIPTS_DIR, `${orderId}.pdf`);
}

export function ticketFilePath(ticketCode: string): string {
  return path.join(TICKETS_DIR, `${ticketCode}.pdf`);
}

/** Chemin relatif stocké en base (hors public). */
export function receiptRelativePath(orderId: string): string {
  return `receipts/${orderId}.pdf`;
}

export function ticketRelativePath(ticketCode: string): string {
  return `tickets/${ticketCode}.pdf`;
}

export const LOGO_WATERMARK = path.join(
  process.cwd(),
  "public",
  "assets",
  "logo",
  "logo-watermark-10pct.png",
);

export const LOGO_HEADER = path.join(
  process.cwd(),
  "public",
  "assets",
  "logo",
  "logo-header.png",
);
