import {
  DeliveryStatus,
  ItemType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type SalesDateRange = {
  from?: Date;
  to?: Date;
};

function paidAtFilter(range?: SalesDateRange) {
  if (!range?.from && !range?.to) return undefined;
  return {
    ...(range.from ? { gte: range.from } : {}),
    ...(range.to ? { lte: range.to } : {}),
  };
}

export async function getSalesDashboard(range?: SalesDateRange) {
  const paidAt = paidAtFilter(range);
  const orderWhere = {
    status: OrderStatus.PAID,
    ...(paidAt ? { paidAt } : {}),
  };

  const [
    revenueAgg,
    orderCount,
    ticketCount,
    productQtyAgg,
    pendingDeliveries,
    paymentBreakdown,
    recentOrders,
    topItems,
    dailyRevenue,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: orderWhere,
      _sum: { totalPaidOnline: true, deliveryFeeIndicative: true },
    }),
    prisma.order.count({ where: orderWhere }),
    prisma.ticket.count({
      where: {
        orderItem: { order: orderWhere },
      },
    }),
    prisma.orderItem.aggregate({
      where: { itemType: ItemType.PRODUCT, order: orderWhere },
      _sum: { quantity: true },
    }),
    prisma.order.count({
      where: {
        status: OrderStatus.PAID,
        wantsDelivery: true,
        deliveryStatus: DeliveryStatus.PENDING,
      },
    }),
    prisma.transaction.groupBy({
      by: ["method"],
      where: {
        status: PaymentStatus.SUCCESS,
        order: orderWhere,
        method: { not: null },
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.order.findMany({
      where: orderWhere,
      orderBy: { paidAt: "desc" },
      take: 10,
      include: {
        receipt: true,
        transactions: {
          where: { status: PaymentStatus.SUCCESS },
          take: 1,
          orderBy: { completedAt: "desc" },
        },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["label", "itemType"],
      where: { order: orderWhere },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: "desc" } },
      take: 8,
    }),
    prisma.order.findMany({
      where: orderWhere,
      select: { paidAt: true, totalPaidOnline: true },
      orderBy: { paidAt: "asc" },
    }),
  ]);

  const ticketRevenue = await prisma.orderItem.aggregate({
    where: { itemType: ItemType.TICKET, order: orderWhere },
    _sum: { lineTotal: true },
  });

  const productRevenue = await prisma.orderItem.aggregate({
    where: { itemType: ItemType.PRODUCT, order: orderWhere },
    _sum: { lineTotal: true },
  });

  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const row of dailyRevenue) {
    if (!row.paidAt) continue;
    const key = row.paidAt.toISOString().slice(0, 10);
    const entry = byDay.get(key) ?? { revenue: 0, orders: 0 };
    entry.revenue += row.totalPaidOnline;
    entry.orders += 1;
    byDay.set(key, entry);
  }

  const last7Days = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, stats]) => ({ date, ...stats }));

  const paymentMethods = paymentBreakdown.map((row) => ({
    method: row.method as PaymentMethod,
    amount: row._sum.amount ?? 0,
    count: row._count,
  }));

  return {
    revenueOnline: revenueAgg._sum.totalPaidOnline ?? 0,
    deliveryFeesIndicative: revenueAgg._sum.deliveryFeeIndicative ?? 0,
    orderCount,
    ticketCount,
    productUnitsSold: productQtyAgg._sum.quantity ?? 0,
    ticketRevenue: ticketRevenue._sum.lineTotal ?? 0,
    productRevenue: productRevenue._sum.lineTotal ?? 0,
    pendingDeliveries,
    paymentMethods,
    recentOrders,
    topItems: topItems.map((row) => ({
      label: row.label,
      itemType: row.itemType,
      quantity: row._sum.quantity ?? 0,
      revenue: row._sum.lineTotal ?? 0,
    })),
    last7Days,
  };
}

export type SalesDashboard = Awaited<ReturnType<typeof getSalesDashboard>>;
