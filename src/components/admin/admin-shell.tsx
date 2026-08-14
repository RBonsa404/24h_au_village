import Link from "next/link";
import { signOut } from "@/lib/auth/config";
import { Button } from "@/components/ui/button";

const CMS_NAV = [
  { href: "/admin/cms", label: "Tableau de bord" },
  { href: "/admin/cms/pages", label: "Pages & blocs" },
  { href: "/admin/cms/announcements", label: "Actualités" },
  { href: "/admin/cms/program", label: "Programme" },
  { href: "/admin/cms/banners", label: "Bannières" },
  { href: "/admin/cms/settings", label: "Réglages site" },
];

export function AdminShell({
  children,
  userName,
  userRole,
}: {
  children: React.ReactNode;
  userName: string;
  userRole: string;
}) {
  return (
    <div className="min-h-screen bg-beige/30">
      <header className="border-b border-earth/10 bg-earth text-village-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <div>
            <p className="text-sm text-sand/80">Administration</p>
            <h1 className="text-lg font-bold">24H AU VILLAGE — CMS</h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-sand/90 sm:inline">
              {userName} ({userRole})
            </span>
            <Link href="/admin/dashboard" className="text-gold hover:underline">
              Ventes
            </Link>
            {userRole === "SUPER_ADMIN" && (
              <Link href="/admin/settings/security" className="text-gold hover:underline">
                Sécurité
              </Link>
            )}
            <Link href="/admin/catalog" className="text-gold hover:underline">
              Catalogue
            </Link>
            <Link href="/" className="text-gold hover:underline">
              Voir le site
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
          {CMS_NAV.map((item) => (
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
          {children}
        </main>
      </div>
    </div>
  );
}
