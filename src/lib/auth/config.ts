import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AdminRole } from "@/generated/prisma/client";
import { writeAuditLog } from "@/lib/audit/logger";
import { prisma } from "@/lib/prisma";
import { verifyTotpCode } from "@/lib/auth/totp";
import { is2FAEnforced } from "@/lib/auth/two-factor-policy";
import { authConfig } from "./auth.config";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  totp: z.string().optional(),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
        totp: { label: "Code 2FA", type: "text" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user?.isActive) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        const ip =
          request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request?.headers?.get("x-real-ip") ||
          null;

        const isSuperAdmin = user.role === AdminRole.SUPER_ADMIN;
        const needs2FASetup =
          is2FAEnforced() &&
          isSuperAdmin &&
          (!user.twoFactorEnabled || !user.twoFactorSecret);

        if (
          is2FAEnforced() &&
          isSuperAdmin &&
          user.twoFactorEnabled &&
          user.twoFactorSecret
        ) {
          if (!parsed.data.totp) return null;
          const totpValid = await verifyTotpCode(user.twoFactorSecret, parsed.data.totp);
          if (!totpValid) {
            await writeAuditLog({
              userId: user.id,
              action: "LOGIN_2FA_FAILED",
              entity: "user",
              entityId: user.id,
              ipAddress: ip,
            });
            return null;
          }
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        await writeAuditLog({
          userId: user.id,
          action: "LOGIN_SUCCESS",
          entity: "user",
          entityId: user.id,
          newValues: { role: user.role, twoFactor: user.twoFactorEnabled },
          ipAddress: ip,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          twoFactorVerified: isSuperAdmin && user.twoFactorEnabled && !!user.twoFactorSecret,
          needs2FASetup,
        };
      },
    }),
  ],
});
