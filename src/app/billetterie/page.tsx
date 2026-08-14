import { TicketCard } from "@/components/catalog/ticket-card";
import { EmptyState, PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getActiveTicketTypes } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";

export default async function BilletteriePage() {
  const tickets = await getActiveTicketTypes();

  return (
    <PageShell>
      <PageHero
        label="Réservation"
        title="Billetterie"
        description="Choisissez vos billets pour 24H AU VILLAGE. Aucun compte requis — vous compléterez vos informations à la commande."
      />
      <PageContent>
        {tickets.length === 0 ? (
          <EmptyState>Aucun billet en vente pour le moment. Revenez bientôt !</EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                id={ticket.id}
                name={ticket.name}
                description={ticket.description}
                price={ticket.price}
                available={ticket.available}
                quota={ticket.quota}
              />
            ))}
          </div>
        )}
      </PageContent>
    </PageShell>
  );
}
