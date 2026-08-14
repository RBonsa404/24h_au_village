import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatus } from "@/generated/prisma/client";
import { OrderDownloads } from "@/components/checkout/order-downloads";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckoutConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      receipt: true,
      items: { include: { tickets: true } },
    },
  });

  if (!order || order.status !== OrderStatus.PAID) notFound();

  const tickets = order.items.flatMap((item) => item.tickets);

  return (
    <PageShell>
      <PageHero
        label="Confirmation"
        title="Paiement confirmé"
        description={`Merci ${order.firstName} ! Votre commande est enregistrée.`}
        compact
      />
      <PageContent size="sm">
        <Card className="card-elevated border-success/25 bg-success/5 text-center">
          <p className="text-4xl text-success" aria-hidden>
            ✓
          </p>
          <dl className="mt-6 space-y-3 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-warm-gray">N° commande</dt>
              <dd className="font-mono font-semibold text-earth">{order.orderNumber}</dd>
            </div>
            {order.receipt && (
              <div className="flex justify-between gap-4">
                <dt className="text-warm-gray">N° reçu</dt>
                <dd className="font-mono text-earth">{order.receipt.receiptNumber}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-warm-gray">Montant payé en ligne</dt>
              <dd className="font-bold text-forest">{formatFcfa(order.totalPaidOnline)}</dd>
            </div>
            {order.wantsDelivery && order.deliveryFeeIndicative > 0 && (
              <div className="flex justify-between gap-4 text-warning">
                <dt>Livraison (à régler au livreur)</dt>
                <dd>{formatFcfa(order.deliveryFeeIndicative)}</dd>
              </div>
            )}
          </dl>

          <OrderDownloads orderId={order.id} phone={order.phone} tickets={tickets} />
        </Card>
        <Link href="/" className="mt-8 inline-block">
          <Button variant="secondary" className="w-full sm:w-auto">
            Retour à l&apos;accueil
          </Button>
        </Link>
      </PageContent>
    </PageShell>
  );
}
