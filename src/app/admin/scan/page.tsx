import { TicketScanPanel } from "@/components/admin/ticket-scan-panel";
import { getRecentScans, getScanStats } from "@/lib/ticket/scan-service";

export const dynamic = "force-dynamic";

export default async function AdminScanPage() {
  const [stats, recentScans] = await Promise.all([getScanStats(), getRecentScans()]);

  return (
    <div className="space-y-8">
      <TicketScanPanel
        scannedToday={stats.scannedToday}
        validRemaining={stats.validRemaining}
      />

      <section>
        <h2 className="text-sm font-semibold text-sand/90">Dernières entrées (aujourd&apos;hui)</h2>
        {recentScans.length === 0 ? (
          <p className="mt-3 text-sm text-sand/70">Aucune entrée enregistrée aujourd&apos;hui.</p>
        ) : (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {recentScans.map((ticket) => (
              <li
                key={ticket.id}
                className="rounded-lg border border-village-white/10 bg-village-white/5 px-3 py-2 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-gold">{ticket.ticketCode}</p>
                    <p className="font-medium">{ticket.holderName}</p>
                    <p className="text-xs text-sand/70">{ticket.ticketTypeName}</p>
                  </div>
                  <div className="text-right text-xs text-sand/70">
                    {ticket.usedAt
                      ? new Intl.DateTimeFormat("fr-FR", {
                          timeStyle: "medium",
                          timeZone: "Africa/Ouagadougou",
                        }).format(ticket.usedAt)
                      : "—"}
                    {ticket.scannedBy && (
                      <p className="mt-0.5">{ticket.scannedBy.name}</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
