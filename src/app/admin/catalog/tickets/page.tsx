import { auth } from "@/lib/auth/config";
import { canManageCatalog } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { TicketsManager } from "@/components/admin/tickets-manager";

export default async function AdminTicketsPage() {
  const session = await auth();
  const tickets = await prisma.ticketType.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <TicketsManager
      initial={tickets}
      readOnly={!canManageCatalog(session?.user?.role)}
    />
  );
}
