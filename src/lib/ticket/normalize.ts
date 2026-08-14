/** Normalise un code billet scanné ou saisi manuellement. */
export function normalizeTicketCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}
