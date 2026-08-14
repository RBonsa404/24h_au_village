import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth/config";
import { canScanTickets, canViewOrders } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/button";

export default async function AdminScanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  if (!canScanTickets(session.user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-earth">Accès refusé</h1>
        <p className="mt-2 text-sm text-warm-gray">
          Cette zone est réservée au contrôle d&apos;accès jour J.
        </p>
      </div>
    );
  }

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  return (
    <div className="min-h-screen bg-earth text-village-white">
      <header className="border-b border-village-white/10 bg-earth">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs text-sand/80">Contrôle d&apos;accès</p>
            <h1 className="text-lg font-bold">24H AU VILLAGE — Scan</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {isSuperAdmin && (
              <Link href="/admin/dashboard" className="text-gold hover:underline">
                Admin
              </Link>
            )}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="border-sand/40 text-village-white"
              >
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6">{children}</main>

      <footer className="mx-auto max-w-lg px-4 pb-8 text-center text-xs text-sand/70">
        {session.user.name} — {session.user.role}
        {canViewOrders(session.user.role) ? null : " · Mode contrôle uniquement"}
      </footer>
    </div>
  );
}
