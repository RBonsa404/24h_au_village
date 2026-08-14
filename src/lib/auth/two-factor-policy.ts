/** Désactiver la 2FA : DISABLE_2FA=true dans .env */
export function is2FAEnforced(): boolean {
  return process.env.DISABLE_2FA !== "true";
}
