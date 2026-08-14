import { auth } from "@/lib/auth/config";
import { canViewOrders } from "@/lib/auth/permissions";

export async function requireFinanceSession() {
  const session = await auth();
  if (!session?.user) {
    return { error: "Non authentifié.", status: 401 as const };
  }
  if (!canViewOrders(session.user.role)) {
    return { error: "Accès refusé.", status: 403 as const };
  }
  return { session };
}
