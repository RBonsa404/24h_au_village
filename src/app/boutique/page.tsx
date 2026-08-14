import { ProductCategory } from "@/generated/prisma/client";
import { ProductCard } from "@/components/catalog/product-card";
import { EmptyState, PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getActiveProducts } from "@/lib/catalog/queries";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/catalog/constants";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BoutiquePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const category =
    cat === "stands" ? ProductCategory.STAND : cat === "boutique" ? ProductCategory.MERCHANDISE : undefined;

  const products = await getActiveProducts(category);

  const tabs = [
    { key: "all", href: "/boutique", label: "Tout" },
    { key: "boutique", href: "/boutique?cat=boutique", label: PRODUCT_CATEGORY_LABELS[ProductCategory.MERCHANDISE] },
    { key: "stands", href: "/boutique?cat=stands", label: PRODUCT_CATEGORY_LABELS[ProductCategory.STAND] },
  ];

  const activeTab = cat === "stands" ? "stands" : cat === "boutique" ? "boutique" : "all";

  return (
    <PageShell>
      <PageHero
        label="Boutique"
        title="Boutique & stands"
        description="Objets de l'événement et réservation d'emplacements exposants."
      />
      <PageContent>
        <nav className="mb-10 flex flex-wrap gap-2" aria-label="Filtrer par catégorie">
          {tabs.map((tab) => (
            <a
              key={tab.key}
              href={tab.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-all",
                activeTab === tab.key
                  ? "bg-forest text-white shadow-md shadow-forest/20"
                  : "border border-earth/10 bg-village-white text-earth hover:border-forest/30 hover:bg-beige",
              )}
              aria-current={activeTab === tab.key ? "page" : undefined}
            >
              {tab.label}
            </a>
          ))}
        </nav>

        {products.length === 0 ? (
          <EmptyState>Aucun article disponible dans cette catégorie.</EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                description={product.description}
                price={product.price}
                stock={product.stock}
                imagePath={product.imagePath}
                category={product.category}
              />
            ))}
          </div>
        )}
      </PageContent>
    </PageShell>
  );
}
