import { auth } from "@/lib/auth/config";
import { canScanTickets } from "@/lib/auth/permissions";

export async function requireScanSession() {
  const session = await auth();
  if (!session?.user) {
    return { error: "Non authentifié.", status: 401 as const };
  }
  if (!canScanTickets(session.user.role)) {
    return { error: "Accès refusé.", status: 403 as const };
  }
  return { session };
}
