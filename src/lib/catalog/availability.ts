export function ticketAvailableQuantity(quota: number | null, soldCount: number): number {
  if (quota === null) return 99;
  return Math.max(0, quota - soldCount);
}

export function isTicketOnSale(
  isActive: boolean,
  saleStartsAt: Date | null,
  saleEndsAt: Date | null,
): boolean {
  if (!isActive) return false;
  const now = new Date();
  if (saleStartsAt && now < saleStartsAt) return false;
  if (saleEndsAt && now > saleEndsAt) return false;
  return true;
}
