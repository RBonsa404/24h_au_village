import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { Card } from "@/components/ui/card";
import { formatFcfa } from "@/lib/utils";

type TicketCardProps = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  available: number;
  quota: number | null;
};

export function TicketCard({ id, name, description, price, available, quota }: TicketCardProps) {
  return (
    <Card hover className="card-elevated flex flex-col border-earth/8">
      <div className="mb-2 inline-flex w-fit rounded-full bg-terracotta/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-terracotta">
        Billetterie
      </div>
      <h3 className="text-xl font-bold text-earth">{name}</h3>
      {description && <p className="mt-2 flex-1 text-sm text-warm-gray">{description}</p>}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-bold text-forest">{formatFcfa(price)}</p>
          <p className="text-xs text-warm-gray">
            {quota !== null ? `${available} place(s) restante(s)` : "Places disponibles"}
          </p>
        </div>
        <AddToCartButton itemType="TICKET" refId={id} maxQuantity={available} />
      </div>
    </Card>
  );
}
