# Checklist go-live — 24H AU VILLAGE

À cocher avant l'ouverture au public. Date : _______________

## Infrastructure

- [ ] Hostinger **Business** actif (Node.js 20.x)
- [ ] Domaine configuré et propagé
- [ ] Certificat SSL Let's Encrypt actif
- [ ] Redirection HTTP → HTTPS forcée
- [ ] `NEXTAUTH_URL` = URL HTTPS finale (sans `/` final)
- [ ] `NEXT_PUBLIC_APP_URL` = idem
- [ ] `DATABASE_URL` en `mariadb://...`
- [ ] `NEXTAUTH_SECRET` généré (prod, unique)
- [ ] `TICKET_HMAC_SECRET` généré (prod, unique)
- [ ] `NODE_ENV=production`
- [ ] `/api/health` retourne `status: ok`

## Base de données

- [ ] Schéma appliqué (`npm run db:deploy` ou `db:migrate:deploy`)
- [ ] Seed exécuté (première fois) ou données réelles importées
- [ ] Sauvegarde automatique MySQL activée (hPanel)
- [ ] Export manuel de test effectué

## Sécurité admin

- [ ] Mot de passe `admin@24hauvillage.bf` changé
- [ ] Mot de passe `finance@24hauvillage.bf` changé
- [ ] Mot de passe `com@24hauvillage.bf` changé
- [ ] Mot de passe `acces@24hauvillage.bf` changé
- [ ] 2FA Super Admin reconfigurée (nouveau QR, pas le secret dev)
- [ ] Test connexion 2FA réussi
- [ ] Headers vérifiés sur [securityheaders.com](https://securityheaders.com)

## Contenu & catalogue

- [ ] Logos dans `public/assets/logo/`
- [ ] Page d'accueil vérifiée (`/`)
- [ ] Programme à jour (`/programme`)
- [ ] Types de billets et prix corrects (`/billetterie`)
- [ ] Produits boutique à jour (`/boutique`)
- [ ] Zones de livraison et frais corrects
- [ ] Coordonnées contact CMS à jour

## Tunnel visiteur

- [ ] Ajout au panier (billet + produit)
- [ ] Checkout sans livraison → paiement mock → confirmation
- [ ] Checkout avec livraison → frais **non** inclus dans total en ligne
- [ ] Téléchargement reçu PDF
- [ ] Téléchargement billet PDF (QR scannable)
- [ ] Récupération via `/commande` (n° + téléphone)
- [ ] Simulation échec paiement → stock non décrémenté

## Équipe jour J

- [ ] Finance : dashboard KPI (`/admin/dashboard`)
- [ ] Finance : export CSV commandes et lignes
- [ ] Finance : suivi livraisons (`/admin/orders`)
- [ ] Communication : CMS opérationnel (`/admin/cms`)
- [ ] Contrôle accès : scan testé sur mobile (`/admin/scan`)
- [ ] Contrôle accès : second scan refusé (billet déjà utilisé)
- [ ] Super Admin : journal d'audit consultable

## Paiement

- [ ] `PAYMENT_PROVIDER=mock` acceptable pour tests finaux
- [ ] OU agrégateur réel configuré (voir `docs/PAYMENT_PROVIDER.md`)
- [ ] Webhooks paiement testés (si agrégateur réel)

## Stockage & sauvegardes

- [ ] Dossier `storage/` accessible en écriture
- [ ] Procédure sauvegarde `storage/` documentée pour l'équipe
- [ ] Plan de restauration DB connu

## Communication

- [ ] URL publique communiquée à l'équipe APPART
- [ ] Contacts support technique identifiés
- [ ] Procédure incident (site down, DB, paiement) définie

---

**Validé par** : _________________________ **Signature** : _________________________
