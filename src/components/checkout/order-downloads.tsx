import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Ticket } from "@/generated/prisma/client";
import { createOrderAccessToken } from "@/lib/orders/download-access";

export function OrderDownloads({
  orderId,
  phone,
  tickets,
}: {
  orderId: string;
  phone: string;
  tickets: Pick<Ticket, "ticketCode" | "ticketTypeName" | "holderName">[];
}) {
  const token = createOrderAccessToken(orderId, phone);
  const receiptUrl = `/api/orders/${orderId}/receipt?token=${encodeURIComponent(token)}`;

  return (
    <div className="mt-6 space-y-4 text-left">
      <p className="text-sm font-medium text-earth">Télécharger vos documents</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <a href={receiptUrl} download>
          <Button type="button" className="w-full sm:w-auto">
            Reçu PDF
          </Button>
        </a>
        {tickets.map((ticket) => {
          const url = `/api/tickets/${ticket.ticketCode}/pdf?token=${encodeURIComponent(token)}`;
          return (
            <a key={ticket.ticketCode} href={url} download>
              <Button type="button" variant="secondary" className="w-full sm:w-auto">
                Billet — {ticket.ticketTypeName}
              </Button>
            </a>
          );
        })}
      </div>
      {tickets.length > 0 && (
        <ul className="rounded-lg bg-beige/50 p-3 text-xs text-warm-gray">
          {tickets.map((t) => (
            <li key={t.ticketCode} className="font-mono">
              {t.ticketTypeName} · {t.ticketCode}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-warm-gray">
        Vous pourrez aussi récupérer vos documents sur{" "}
        <Link href="/commande" className="text-forest underline">
          /commande
        </Link>{" "}
        avec votre n° de commande et téléphone.
      </p>
    </div>
  );
}
