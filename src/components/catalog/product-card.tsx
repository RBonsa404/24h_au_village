import Image from "next/image";
import { ProductCategory } from "@/generated/prisma/client";
import { Card } from "@/components/ui/card";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/catalog/constants";
import { formatFcfa } from "@/lib/utils";

type ProductCardProps = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imagePath: string | null;
  category: ProductCategory;
};

export function ProductCard({
  id,
  name,
  description,
  price,
  stock,
  imagePath,
  category,
}: ProductCardProps) {
  return (
    <Card hover className="card-elevated flex flex-col overflow-hidden border-earth/8 p-0">
      <div className="relative aspect-[4/3] bg-gradient-to-br from-beige to-sand/30">
        {imagePath ? (
          <Image src={imagePath} alt={name} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-warm-gray">
            {PRODUCT_CATEGORY_LABELS[category as keyof typeof PRODUCT_CATEGORY_LABELS]}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 inline-flex w-fit rounded-full bg-terracotta/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-terracotta">
          {PRODUCT_CATEGORY_LABELS[category as keyof typeof PRODUCT_CATEGORY_LABELS]}
        </div>
        <h3 className="text-lg font-bold text-earth">{name}</h3>
        {description && <p className="mt-2 flex-1 text-sm text-warm-gray line-clamp-3">{description}</p>}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xl font-bold text-forest">{formatFcfa(price)}</p>
            <p className="text-xs text-warm-gray">{stock} en stock</p>
          </div>
          <AddToCartButton itemType="PRODUCT" refId={id} maxQuantity={stock} />
        </div>
      </div>
    </Card>
  );
}
