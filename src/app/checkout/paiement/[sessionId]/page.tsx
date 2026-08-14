import { notFound } from "next/navigation";
import { PaymentConfirmPanel } from "@/components/checkout/payment-confirm-panel";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CheckoutPaymentSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  const transaction = await prisma.transaction.findFirst({
    where: { providerRef: sessionId },
    include: { order: true },
  });

  if (!transaction?.order) notFound();

  return (
    <PageShell>
      <PageHero
        label="Paiement"
        title="Confirmation paiement"
        description={`Commande ${transaction.order.orderNumber}`}
        compact
      />
      <PageContent size="md">
        <PaymentConfirmPanel
          sessionId={sessionId}
          amount={transaction.amount}
          orderNumber={transaction.order.orderNumber}
        />
      </PageContent>
    </PageShell>
  );
}
