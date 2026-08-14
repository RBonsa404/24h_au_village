import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import { canManageCatalog, canViewCatalog } from "@/lib/auth/permissions";
import { signOut } from "@/lib/auth/config";
import { Button } from "@/components/ui/button";

const CATALOG_NAV = [
  { href: "/admin/catalog", label: "Vue d'ensemble" },
  { href: "/admin/catalog/tickets", label: "Types de billets" },
  { href: "/admin/catalog/products", label: "Produits & stands" },
];

export default async function AdminCatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  if (!canViewCatalog(session.user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-earth">Accès refusé</h1>
      </div>
    );
  }

  const readOnly = !canManageCatalog(session.user.role);

  return (
    <div className="min-h-screen bg-beige/30">
      <header className="border-b border-earth/10 bg-earth text-village-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <div>
            <p className="text-sm text-sand/80">Administration — Catalogue</p>
            <h1 className="text-lg font-bold">Billetterie & boutique</h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/admin/cms" className="text-gold hover:underline">
              CMS
            </Link>
            <Link href="/admin/dashboard" className="text-gold hover:underline">
              Ventes
            </Link>
            <Link href="/" className="text-gold hover:underline">
              Site public
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <Button type="submit" variant="outline" size="sm" className="border-sand/40 text-village-white">
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr] md:px-6">
        <nav className="space-y-1">
          {CATALOG_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-earth hover:bg-village-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <main className="rounded-2xl border border-earth/10 bg-village-white p-6 shadow-sm">
          {readOnly && (
            <p className="mb-4 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning">
              Lecture seule — modifications réservées au Super Admin.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
