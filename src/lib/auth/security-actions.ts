"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { auth } from "@/lib/auth/config";
import { canManageSecurity } from "@/lib/auth/permissions";
import { buildTotpUri, createTotpSecret, verifyTotpCode } from "@/lib/auth/totp";
import { writeAuditLog } from "@/lib/audit/logger";
import { prisma } from "@/lib/prisma";

function getClientIp(headerStore: Headers): string {
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown"
  );
}

export async function start2FASetup() {
  const session = await auth();
  if (!canManageSecurity(session?.user?.role)) {
    return { error: "Accès refusé." };
  }

  const secret = createTotpSecret();
  const uri = buildTotpUri(secret, session!.user!.email!);
  const qrDataUrl = await QRCode.toDataURL(uri, { margin: 1, width: 256 });

  return { secret, qrDataUrl };
}

export async function confirm2FASetup(secret: string, code: string) {
  const session = await auth();
  if (!canManageSecurity(session?.user?.role)) {
    return { error: "Accès refusé." };
  }

  const valid = await verifyTotpCode(secret, code);
  if (!valid) {
    return { error: "Code invalide. Vérifiez l'heure de votre téléphone." };
  }

  const headerStore = await headers();
  const ip = getClientIp(headerStore);

  await prisma.user.update({
    where: { id: session!.user!.id },
    data: {
      twoFactorSecret: secret,
      twoFactorEnabled: true,
    },
  });

  await writeAuditLog({
    userId: session!.user!.id,
    action: "2FA_ENABLED",
    entity: "user",
    entityId: session!.user!.id,
    ipAddress: ip,
  });

  revalidatePath("/admin/settings/security");
  return { success: true };
}

export async function disable2FA(code: string) {
  const session = await auth();
  if (!canManageSecurity(session?.user?.role)) {
    return { error: "Accès refusé." };
  }

  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id },
    select: { twoFactorSecret: true },
  });

  if (!user?.twoFactorSecret) {
    return { error: "2FA non configurée." };
  }

  const valid = await verifyTotpCode(user.twoFactorSecret, code);
  if (!valid) {
    return { error: "Code invalide." };
  }

  const headerStore = await headers();
  const ip = getClientIp(headerStore);

  await prisma.user.update({
    where: { id: session!.user!.id },
    data: {
      twoFactorSecret: null,
      twoFactorEnabled: false,
    },
  });

  await writeAuditLog({
    userId: session!.user!.id,
    action: "2FA_DISABLED",
    entity: "user",
    entityId: session!.user!.id,
    ipAddress: ip,
  });

  revalidatePath("/admin/settings/security");
  return { success: true };
}
