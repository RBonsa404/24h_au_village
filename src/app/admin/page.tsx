import { redirect } from "next/navigation";
import { AdminRole } from "@/generated/prisma/client";
import { auth } from "@/lib/auth/config";
import { canManageCms, canScanTickets, canViewOrders } from "@/lib/auth/permissions";
import { is2FAEnforced } from "@/lib/auth/two-factor-policy";

export default async function AdminIndexPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  if (is2FAEnforced() && session.user.role === AdminRole.SUPER_ADMIN && session.user.needs2FASetup) {
    redirect("/admin/settings/security");
  }
  if (session.user.role === AdminRole.ACCESS_CONTROL) {
    redirect("/admin/scan");
  }
  if (canViewOrders(session.user.role)) {
    redirect("/admin/dashboard");
  }
  if (canManageCms(session.user.role)) {
    redirect("/admin/cms");
  }
  if (canScanTickets(session.user.role)) {
    redirect("/admin/scan");
  }
  redirect("/admin/login");
}
