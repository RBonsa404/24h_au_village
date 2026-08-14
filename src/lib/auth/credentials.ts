import { headers } from "next/headers";
import { AdminRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyTotpCode } from "@/lib/auth/totp";
import { is2FAEnforced } from "@/lib/auth/two-factor-policy";
import { checkRateLimit } from "@/lib/security/rate-limit";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const BCRYPT_ROUNDS = 12;

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

function getClientIp(headerStore: Headers): string {
  return (
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "unknown"
  );
}

export async function checkAdminCredentials(email: string, password: string) {
  const headerStore = await headers();
  const ip = getClientIp(headerStore);
  const limit = Number(process.env.RATE_LIMIT_LOGIN ?? 10);
  const rate = checkRateLimit(`login:${ip}`, limit, 60_000);

  if (!rate.allowed) {
    return {
      ok: false as const,
      error: `Trop de tentatives. Réessayez dans ${rate.retryAfterSec} s.`,
    };
  }

  const parsed = credentialsSchema.safeParse({ email, password });
  if (!parsed.success) {
    return { ok: false as const, error: "Email ou mot de passe incorrect." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (!user?.isActive) {
    return { ok: false as const, error: "Email ou mot de passe incorrect." };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    return { ok: false as const, error: "Email ou mot de passe incorrect." };
  }

  const requires2FA =
    is2FAEnforced() &&
    user.role === AdminRole.SUPER_ADMIN &&
    user.twoFactorEnabled &&
    !!user.twoFactorSecret;

  const needs2FASetup =
    is2FAEnforced() &&
    user.role === AdminRole.SUPER_ADMIN &&
    (!user.twoFactorEnabled || !user.twoFactorSecret);

  return {
    ok: true as const,
    requires2FA,
    needs2FASetup,
    email: user.email,
  };
}

export async function validateUserTotp(email: string, totp: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { twoFactorSecret: true, twoFactorEnabled: true, role: true },
  });

  if (
    !user?.twoFactorSecret ||
    !user.twoFactorEnabled ||
    user.role !== AdminRole.SUPER_ADMIN
  ) {
    return false;
  }

  return verifyTotpCode(user.twoFactorSecret, totp);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}
