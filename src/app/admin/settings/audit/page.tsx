import { redirect } from "next/navigation";
import { getRecentAuditLogs } from "@/lib/audit/logger";
import { auth } from "@/lib/auth/config";
import { canViewAuditLog } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

const ACTION_LABELS: Record<string, string> = {
  LOGIN_SUCCESS: "Connexion réussie",
  LOGIN_2FA_FAILED: "Échec 2FA",
  "2FA_ENABLED": "2FA activée",
  "2FA_DISABLED": "2FA désactivée",
  TICKET_SCAN_ACCEPTED: "Scan billet — entrée",
  TICKET_SCAN_REJECTED: "Scan billet — refus",
  TICKET_SCAN_ALREADY_USED: "Scan billet — déjà utilisé",
  DELIVERY_STATUS_UPDATED: "Statut livraison modifié",
  EXPORT_SALES: "Export ventes CSV",
};

export default async function AuditLogPage() {
  const session = await auth();
  if (!canViewAuditLog(session?.user?.role)) redirect("/admin/login");

  const logs = await getRecentAuditLogs(150);

  return (
    <div>
      <h2 className="text-xl font-bold text-earth">Journal d&apos;audit</h2>
      <p className="mt-1 text-sm text-warm-gray">
        Traçabilité des actions sensibles (connexions, scans, exports…).
      </p>

      {logs.length === 0 ? (
        <p className="mt-8 text-sm text-warm-gray">Aucune entrée pour le moment.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-earth/10 text-warm-gray">
                <th className="pb-2 pr-4 font-medium">Date</th>
                <th className="pb-2 pr-4 font-medium">Utilisateur</th>
                <th className="pb-2 pr-4 font-medium">Action</th>
                <th className="pb-2 pr-4 font-medium">Entité</th>
                <th className="pb-2 font-medium">IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-earth/5 align-top">
                  <td className="py-2 pr-4 text-xs text-warm-gray whitespace-nowrap">
                    {new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "short",
                      timeStyle: "medium",
                      timeZone: "Africa/Ouagadougou",
                    }).format(log.createdAt)}
                  </td>
                  <td className="py-2 pr-4">
                    {log.user ? (
                      <>
                        <p className="font-medium">{log.user.name}</p>
                        <p className="text-xs text-warm-gray">{log.user.email}</p>
                      </>
                    ) : (
                      <span className="text-warm-gray">—</span>
                    )}
                  </td>
                  <td className="py-2 pr-4">
                    {ACTION_LABELS[log.action] ?? log.action}
                  </td>
                  <td className="py-2 pr-4 font-mono text-xs text-warm-gray">
                    {log.entity}
                    {log.entityId ? ` / ${log.entityId.slice(0, 8)}…` : ""}
                  </td>
                  <td className="py-2 text-xs text-warm-gray">{log.ipAddress ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
