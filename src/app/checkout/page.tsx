import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getCart } from "@/lib/cart/actions";
import { getDeliveryZones } from "@/lib/checkout/actions";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [cart, deliveryZones] = await Promise.all([getCart(), getDeliveryZones()]);

  if (cart.items.length === 0) {
    redirect("/panier");
  }

  return (
    <PageShell>
      <PageHero
        label="Étape 1 sur 2"
        title="Commande"
        description="Informations personnelles et livraison."
        compact
      />
      <PageContent size="md">
        <CheckoutForm cart={cart} deliveryZones={deliveryZones} />
      </PageContent>
    </PageShell>
  );
}
