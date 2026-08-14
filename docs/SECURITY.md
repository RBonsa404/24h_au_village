# Sécurité — 24H AU VILLAGE

## Visiteur (sans compte)

| Menace | Mitigation |
|---|---|
| Spam checkout | Rate limit 10 req/min/IP (`RATE_LIMIT_CHECKOUT`) |
| Injection formulaire | Validation Zod + Prisma paramétré |
| XSS | Échappement React, sanitisation CMS (DOMPurify) |
| CSRF | Tokens sur POST sensibles |
| Téléphone invalide | Regex format Burkina (+226 / 0X XX XX XX XX) |

## Admin

| Mesure | Détail |
|---|---|
| Mots de passe | bcrypt/Argon2, cost ≥ 12 |
| Sessions | NextAuth, cookies HttpOnly Secure SameSite |
| 2FA | Obligatoire Super Admin (TOTP via otplib) |
| Timeout | Déconnexion auto après inactivité (configurable) |
| Rôles | Voir ROLES_PERMISSIONS.md |

## Transport & headers

- HTTPS forcé (Hostinger SSL)
- HSTS, CSP, X-Frame-Options, X-Content-Type-Options
- Configurés dans `next.config.ts` (phase 9)

## Données personnelles

- Nom, téléphone, zone : accès Finance + Super Admin uniquement
- Jamais exposées dans les API publiques
- Stockage MySQL chiffré au repos (responsabilité hébergeur)

## Billets anti-fraude

- `ticket_code` unique (format `24HV-XXXXXXXX`)
- `verification_hash` = HMAC-SHA256(`ticket_code`, `TICKET_HMAC_SECRET`)
- Scan jour J : vérification hash avant marquage `USED`

## Secrets

Tous dans `.env`, jamais commités. Voir `.env.example`.
