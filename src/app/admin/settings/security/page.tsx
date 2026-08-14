import { redirect } from "next/navigation";
import { TwoFactorSetupPanel } from "@/components/admin/two-factor-setup";
import { auth } from "@/lib/auth/config";
import { canManageSecurity } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SecuritySettingsPage() {
  const session = await auth();
  if (!canManageSecurity(session?.user?.role)) redirect("/admin/login");

  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id },
    select: { twoFactorEnabled: true, twoFactorSecret: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-earth">Authentification à deux facteurs</h2>
        <p className="mt-1 text-sm text-warm-gray">
          Obligatoire pour le compte Super Admin. Utilisez une application TOTP (Google
          Authenticator, Authy…).
        </p>
      </div>

      <TwoFactorSetupPanel
        enabled={user?.twoFactorEnabled ?? false}
        hasSecret={!!user?.twoFactorSecret}
      />

      <div className="rounded-lg border border-earth/10 bg-beige/20 p-4 text-xs text-warm-gray">
        <p className="font-medium text-earth">Environnement de développement</p>
        <p className="mt-2">
          Le seed configure le secret <code className="font-mono">JBSWY3DPEHPK3PXP</code> pour{" "}
          <code className="font-mono">admin@24hauvillage.bf</code>. Ajoutez-le manuellement dans
          votre application 2FA ou scannez le QR généré lors de la configuration.
        </p>
      </div>
    </div>
  );
}
