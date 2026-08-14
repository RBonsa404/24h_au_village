import { generateSecret, generateURI, verify } from "otplib";

const ISSUER = "24H AU VILLAGE";

export function createTotpSecret(): string {
  return generateSecret();
}

export function buildTotpUri(secret: string, email: string): string {
  return generateURI({
    issuer: ISSUER,
    label: email,
    secret,
  });
}

export async function verifyTotpCode(secret: string, token: string): Promise<boolean> {
  const normalized = token.replace(/\s/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  const result = await verify({ secret, token: normalized });
  return result.valid;
}

/** Secret TOTP fixe pour le compte Super Admin de développement (seed). */
export const DEV_SUPER_ADMIN_TOTP_SECRET = "JBSWY3DPEHPK3PXP";
