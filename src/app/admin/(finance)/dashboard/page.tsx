import Link from "next/link";
import { PaymentMethod } from "@/generated/prisma/client";
import { getSalesDashboard } from "@/lib/analytics/sales-queries";
import { Card } from "@/components/ui/card";
import { formatFcfa } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  MOBILE_MONEY: "Mobile Money",
  CARD: "Carte bancaire",
};

function KpiCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card>
      <p className="text-sm text-warm-gray">{label}</p>
      <p className="mt-2 text-2xl font-bold text-forest">{value}</p>
      {hint && <p className="mt-1 text-xs text-warm-gray">{hint}</p>}
    </Card>
  );
}

export default async function AdminDashboardPage() {
  const data = await getSalesDashboard();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-earth">Tableau de bord ventes</h2>
          <p className="mt-1 text-sm text-warm-gray">
            Chiffres mis à jour en temps réel après chaque paiement.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/exports/sales?scope=orders"
            className="inline-flex items-center rounded-lg bg-forest px-4 py-2 text-sm font-medium text-village-white hover:bg-forest/90"
          >
            Export commandes (CSV)
          </a>
          <a
            href="/api/admin/exports/sales?scope=items"
            className="inline-flex items-center rounded-lg border border-earth/20 px-4 py-2 text-sm font-medium text-earth hover:bg-beige/50"
          >
            Export lignes (CSV)
          </a>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="CA payé en ligne" value={formatFcfa(data.revenueOnline)} />
        <KpiCard label="Commandes payées" value={String(data.orderCount)} />
        <KpiCard label="Billets émis" value={String(data.ticketCount)} />
        <KpiCard
          label="Livraisons en attente"
          value={String(data.pendingDeliveries)}
          hint={
            data.pendingDeliveries > 0
              ? "À traiter dans Commandes"
              : "Aucune livraison en cours"
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-earth">Répartition par catégorie</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-warm-gray">Billetterie</dt>
              <dd className="font-semibold">{formatFcfa(data.ticketRevenue)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-warm-gray">Boutique & stands</dt>
              <dd className="font-semibold">{formatFcfa(data.productRevenue)}</dd>
            </div>
            <div className="flex justify-between border-t border-earth/10 pt-3">
              <dt className="text-warm-gray">Produits vendus (unités)</dt>
              <dd>{data.productUnitsSold}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-warm-gray">Frais livraison indicatifs cumulés</dt>
              <dd className="text-warning">{formatFcfa(data.deliveryFeesIndicative)}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h3 className="font-semibold text-earth">Moyens de paiement</h3>
          {data.paymentMethods.length === 0 ? (
            <p className="mt-4 text-sm text-warm-gray">Aucune transaction enregistrée.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {data.paymentMethods.map((row) => (
                <li key={row.method} className="flex justify-between">
                  <span className="text-warm-gray">
                    {PAYMENT_LABELS[row.method]} ({row.count})
                  </span>
                  <span className="font-semibold">{formatFcfa(row.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {data.topItems.length > 0 && (
        <Card>
          <h3 className="font-semibold text-earth">Articles les plus vendus</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[400px] text-left text-sm">
              <thead>
                <tr className="border-b border-earth/10 text-warm-gray">
                  <th className="pb-2 pr-4 font-medium">Article</th>
                  <th className="pb-2 pr-4 font-medium">Type</th>
                  <th className="pb-2 pr-4 font-medium">Qté</th>
                  <th className="pb-2 font-medium">CA</th>
                </tr>
              </thead>
              <tbody>
                {data.topItems.map((item) => (
                  <tr key={`${item.itemType}-${item.label}`} className="border-b border-earth/5">
                    <td className="py-2 pr-4">{item.label}</td>
                    <td className="py-2 pr-4 text-warm-gray">
                      {item.itemType === "TICKET" ? "Billet" : "Produit"}
                    </td>
                    <td className="py-2 pr-4">{item.quantity}</td>
                    <td className="py-2 font-medium">{formatFcfa(item.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {data.last7Days.length > 0 && (
        <Card>
          <h3 className="font-semibold text-earth">Activité récente (par jour)</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-earth/10 text-warm-gray">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Commandes</th>
                  <th className="pb-2 font-medium">CA en ligne</th>
                </tr>
              </thead>
              <tbody>
                {data.last7Days.map((day) => (
                  <tr key={day.date} className="border-b border-earth/5">
                    <td className="py-2 pr-4 font-mono text-xs">{day.date}</td>
                    <td className="py-2 pr-4">{day.orders}</td>
                    <td className="py-2">{formatFcfa(day.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-earth">Dernières commandes</h3>
          <Link href="/admin/orders" className="text-sm text-forest underline">
            Voir tout
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-warm-gray">Aucune vente pour le moment.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-earth/10 text-warm-gray">
                  <th className="pb-2 pr-4 font-medium">Commande</th>
                  <th className="pb-2 pr-4 font-medium">Client</th>
                  <th className="pb-2 pr-4 font-medium">Montant</th>
                  <th className="pb-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-earth/5">
                    <td className="py-2 pr-4 font-mono text-xs">{order.orderNumber}</td>
                    <td className="py-2 pr-4">
                      {order.firstName} {order.lastName}
                    </td>
                    <td className="py-2 pr-4 font-semibold text-forest">
                      {formatFcfa(order.totalPaidOnline)}
                    </td>
                    <td className="py-2 text-xs text-warm-gray">
                      {order.paidAt
                        ? new Intl.DateTimeFormat("fr-FR", {
                            dateStyle: "short",
                            timeStyle: "short",
                            timeZone: "Africa/Ouagadougou",
                          }).format(order.paidAt)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
