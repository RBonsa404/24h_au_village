import Link from "next/link";
import { CartView } from "@/components/cart/cart-view";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getCart } from "@/lib/cart/actions";

export const dynamic = "force-dynamic";

export default async function PanierPage() {
  const cart = await getCart();

  return (
    <PageShell>
      <PageHero
        label="Commande"
        title="Mon panier"
        description="Billets et produits — session valide 2 heures."
        compact
      />
      <PageContent>
        <div className="mb-8 flex justify-end">
          <Link
            href="/billetterie"
            className="text-sm font-medium text-forest transition hover:text-forest-600"
          >
            ← Continuer mes achats
          </Link>
        </div>
        <CartView initialCart={cart} />
      </PageContent>
    </PageShell>
  );
}
