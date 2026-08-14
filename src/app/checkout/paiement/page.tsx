import { notFound, redirect } from "next/navigation";
import { OrderStatus } from "@/generated/prisma/client";
import { PaymentMethodForm } from "@/components/checkout/payment-method-form";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CheckoutPaymentSelectPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  if (!orderId) redirect("/checkout");

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) notFound();

  if (order.status === OrderStatus.PAID) {
    redirect(`/checkout/confirmation/${order.id}`);
  }
  if (order.status !== OrderStatus.PENDING_PAYMENT) {
    redirect("/panier");
  }
  if (order.expiresAt && order.expiresAt < new Date()) {
    redirect("/panier");
  }

  return (
    <PageShell>
      <PageHero
        label="Étape 2 sur 2"
        title="Paiement sécurisé"
        description={`Commande ${order.orderNumber}`}
        compact
      />
      <PageContent size="md">
        <PaymentMethodForm
          order={{
            id: order.id,
            orderNumber: order.orderNumber,
            totalPaidOnline: order.totalPaidOnline,
            deliveryFeeIndicative: order.deliveryFeeIndicative,
            wantsDelivery: order.wantsDelivery,
          }}
        />
      </PageContent>
    </PageShell>
  );
}
