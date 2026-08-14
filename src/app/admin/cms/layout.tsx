import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { canManageCms } from "@/lib/auth/permissions";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminCmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (!canManageCms(session.user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-xl font-bold text-earth">Accès refusé</h1>
          <p className="mt-2 text-warm-gray">Votre rôle ne permet pas d&apos;accéder au CMS.</p>
        </div>
      </div>
    );
  }

  return (
    <AdminShell userName={session.user.name ?? ""} userRole={session.user.role}>
      {children}
    </AdminShell>
  );
}
