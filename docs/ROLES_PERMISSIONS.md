# Rôles et permissions

## Rôles

| Rôle | Code | Description |
|---|---|---|
| Super Admin | `SUPER_ADMIN` | Accès total, gestion admins, 2FA obligatoire |
| Finance | `FINANCE` | Ventes, exports, livraisons, frais |
| Communication | `COMMUNICATION` | CMS, actualités, programme, bannières |
| Contrôle d'accès | `ACCESS_CONTROL` | Scan QR jour J uniquement |

## Matrice

| Action | Super | Finance | Com | Accès |
|---|---|---|---|---|
| CRUD billets/produits | ✓ | lecture | — | — |
| Voir commandes + PII | ✓ | ✓ | — | — |
| Exports comptables | ✓ | ✓ | — | — |
| Saisir frais | ✓ | ✓ | — | — |
| Gérer livraisons | ✓ | ✓ | — | — |
| CMS / promo | ✓ | — | ✓ | — |
| Scan billet QR | ✓ | — | — | ✓ |
| Gérer admins | ✓ | — | — | — |
| Audit log | ✓ | lecture | — | — |

## Routes admin (prévues)

- `/admin` — dashboard (Finance+)
- `/admin/catalogue` — billets/produits (Super)
- `/admin/commandes` — suivi ventes (Finance+)
- `/admin/cms` — contenu (Communication+)
- `/admin/scan` — contrôle jour J (Access+)
- `/admin/settings` — réglages site (Super)

Implémentation : middleware Next.js + vérification rôle en API.
