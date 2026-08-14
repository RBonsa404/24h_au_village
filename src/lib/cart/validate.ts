import { prisma } from "@/lib/prisma";
import type { CartItemType, RawCart, ValidatedCart, ValidatedCartLine } from "./types";
import { cartLineKey } from "./types";
import { isTicketOnSale, ticketAvailableQuantity } from "@/lib/catalog/availability";

export async function validateCart(raw: RawCart): Promise<ValidatedCart> {
  const lines: ValidatedCartLine[] = [];

  for (const line of raw.items) {
    if (line.quantity < 1) continue;

    if (line.itemType === "TICKET") {
      const ticket = await prisma.ticketType.findUnique({ where: { id: line.refId } });
      if (!ticket || !isTicketOnSale(ticket.isActive, ticket.saleStartsAt, ticket.saleEndsAt)) continue;

      const maxQty = ticketAvailableQuantity(ticket.quota, ticket.soldCount);
      if (maxQty === 0) continue;

      const quantity = Math.min(line.quantity, maxQty, 20);
      lines.push({
        key: cartLineKey("TICKET", ticket.id),
        itemType: "TICKET" satisfies CartItemType,
        refId: ticket.id,
        label: ticket.name,
        description: ticket.description,
        unitPrice: ticket.price,
        quantity,
        lineTotal: ticket.price * quantity,
        maxQuantity: maxQty,
      });
    }

    if (line.itemType === "PRODUCT") {
      const product = await prisma.product.findUnique({ where: { id: line.refId } });
      if (!product?.isActive || product.stock < 1) continue;

      const quantity = Math.min(line.quantity, product.stock, 20);
      lines.push({
        key: cartLineKey("PRODUCT", product.id),
        itemType: "PRODUCT" satisfies CartItemType,
        refId: product.id,
        label: product.name,
        description: product.description,
        unitPrice: product.price,
        quantity,
        lineTotal: product.price * quantity,
        maxQuantity: product.stock,
        imagePath: product.imagePath,
        category: product.category,
      });
    }
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const itemCount = lines.reduce((s, l) => s + l.quantity, 0);

  return { items: lines, subtotal, itemCount };
}
