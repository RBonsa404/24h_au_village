import { createHmac, randomBytes } from "crypto";

const TICKET_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTicketCode(): string {
  const bytes = randomBytes(8);
  let code = "24HV-";
  for (let i = 0; i < 8; i++) {
    code += TICKET_CODE_ALPHABET[bytes[i] % TICKET_CODE_ALPHABET.length];
  }
  return code;
}

export function generateOrderNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `24HV-${year}-${String(sequence).padStart(5, "0")}`;
}

export function generateReceiptNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `REC-${year}-${String(sequence).padStart(5, "0")}`;
}

export function signTicketVerification(ticketCode: string): string {
  const secret = process.env.TICKET_HMAC_SECRET;
  if (!secret) {
    throw new Error("TICKET_HMAC_SECRET manquant dans les variables d'environnement.");
  }
  return createHmac("sha256", secret).update(ticketCode).digest("hex");
}

export function verifyTicketHash(ticketCode: string, hash: string): boolean {
  try {
    const expected = signTicketVerification(ticketCode);
    return expected === hash;
  } catch {
    return false;
  }
}
