import { ProductCategory } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { isTicketOnSale, ticketAvailableQuantity } from "./availability";

export async function getActiveTicketTypes() {
  const all = await prisma.ticketType.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return all
    .filter((t) => isTicketOnSale(t.isActive, t.saleStartsAt, t.saleEndsAt))
    .map((t) => ({
      ...t,
      available: ticketAvailableQuantity(t.quota, t.soldCount),
    }))
    .filter((t) => t.available > 0);
}

export async function getActiveProducts(category?: ProductCategory) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      stock: { gt: 0 },
      ...(category ? { category } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}
