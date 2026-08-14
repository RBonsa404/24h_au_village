import { OrderStatus, PaymentMethod, PaymentStatus } from "@/generated/prisma/client";
import {
  DeliveryStatusBadge,
  DeliveryStatusForm,
} from "@/components/admin/delivery-status";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  MOBILE_MONEY: "MoMo",
  CARD: "Carte",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    where: { status: OrderStatus.PAID },
    orderBy: { paidAt: "desc" },
    take: 200,
    include: {
      receipt: true,
      deliveryZone: true,
      items: { include: { tickets: true } },
      transactions: {
        where: { status: PaymentStatus.SUCCESS },
        take: 1,
        orderBy: { completedAt: "desc" },
      },
    },
  });

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-earth">Commandes payées</h2>
          <p className="mt-1 text-sm text-warm-gray">
            {orders.length} commande(s) — détail client, livraison et articles.
          </p>
        </div>
        <a
          href="/api/admin/exports/sales?scope=orders"
          className="inline-flex items-center rounded-lg border border-earth/20 px-4 py-2 text-sm font-medium text-earth hover:bg-beige/50"
        >
          Exporter CSV
        </a>
      </div>

      {orders.length === 0 ? (
        <p className="mt-8 text-sm text-warm-gray">Aucune commande payée pour le moment.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-earth/10 text-warm-gray">
                <th className="pb-2 pr-4 font-medium">Commande</th>
                <th className="pb-2 pr-4 font-medium">Client</th>
                <th className="pb-2 pr-4 font-medium">Articles</th>
                <th className="pb-2 pr-4 font-medium">Montant</th>
                <th className="pb-2 pr-4 font-medium">Paiement</th>
                <th className="pb-2 pr-4 font-medium">Livraison</th>
                <th className="pb-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const ticketCount = order.items.reduce((n, i) => n + i.tickets.length, 0);
                const itemsSummary = order.items
                  .map((i) => `${i.label} ×${i.quantity}`)
                  .join(", ");
                const method = order.transactions[0]?.method;

                return (
                  <tr key={order.id} className="border-b border-earth/5 align-top">
                    <td className="py-3 pr-4">
                      <p className="font-mono text-xs">{order.orderNumber}</p>
                      {order.receipt && (
                        <p className="mt-0.5 text-xs text-warm-gray">{order.receipt.receiptNumber}</p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-earth">
                        {order.firstName} {order.lastName}
                      </p>
                      <p className="text-xs text-warm-gray">{order.phone}</p>
                      <p className="text-xs text-warm-gray">{order.residenceZone}</p>
                    </td>
                    <td className="py-3 pr-4 max-w-[200px] text-xs text-warm-gray">
                      {itemsSummary}
                      {ticketCount > 0 && (
                        <p className="mt-1 text-forest">{ticketCount} billet(s)</p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-forest">
                        {formatFcfa(order.totalPaidOnline)}
                      </p>
                      {order.wantsDelivery && order.deliveryFeeIndicative > 0 && (
                        <p className="text-xs text-warning">
                          +{formatFcfa(order.deliveryFeeIndicative)} livr.
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-warm-gray">
                      {method ? PAYMENT_LABELS[method] : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      {order.wantsDelivery ? (
                        <div className="space-y-2">
                          <DeliveryStatusBadge status={order.deliveryStatus} />
                          {order.deliveryZone && (
                            <p className="text-xs text-warm-gray">{order.deliveryZone.name}</p>
                          )}
                          <DeliveryStatusForm
                            orderId={order.id}
                            currentStatus={order.deliveryStatus}
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-warm-gray">—</span>
                      )}
                    </td>
                    <td className="py-3 text-xs text-warm-gray">
                      {order.paidAt
                        ? new Intl.DateTimeFormat("fr-FR", {
                            dateStyle: "short",
                            timeStyle: "short",
                            timeZone: "Africa/Ouagadougou",
                          }).format(order.paidAt)
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
