import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function CatalogOverviewPage() {
  const [tickets, products] = await Promise.all([
    prisma.ticketType.count(),
    prisma.product.count(),
  ]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Catalogue ventes</h2>
      <p className="mt-2 text-warm-gray">
        Gérez les billets et produits visibles sur la billetterie et la boutique.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/catalog/tickets" className="rounded-xl border border-earth/10 p-6 hover:bg-beige/30">
          <p className="text-3xl font-bold text-forest">{tickets}</p>
          <p className="text-sm text-earth">Types de billets</p>
        </Link>
        <Link href="/admin/catalog/products" className="rounded-xl border border-earth/10 p-6 hover:bg-beige/30">
          <p className="text-3xl font-bold text-forest">{products}</p>
          <p className="text-sm text-earth">Produits & stands</p>
        </Link>
      </div>
    </div>
  );
}
