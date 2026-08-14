import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SiteNav } from "@/components/layout/site-nav";
import type { SiteSettingsMap } from "@/lib/cms/queries";
import { settingsToContact } from "@/lib/cms/settings-contact";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/programme", label: "Programme" },
  { href: "/billetterie", label: "Billetterie" },
  { href: "/boutique", label: "Boutique" },
];

export function SiteHeader({ settings }: { settings: SiteSettingsMap }) {
  const contact = settingsToContact(settings);

  return (
    <header className="sticky top-0 z-50 border-b border-earth/8 bg-village-white/90 shadow-sm shadow-earth/5 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <BrandLogo variant="header" />
        <SiteNav whatsappHref={contact.whatsapp} />
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettingsMap }) {
  const contact = settingsToContact(settings);

  return (
    <footer className="mt-auto border-t border-earth-900/20 bg-gradient-to-b from-earth to-earth-900 text-village-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3 md:px-6">
        <div>
          <BrandLogo variant="footer" href="/" className="mb-5 inline-flex" />
          <p className="text-sm leading-relaxed text-sand/90">{contact.footerTagline}</p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gold">Navigation</h3>
          <ul className="space-y-2.5 text-sm text-sand/90">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/commande" className="transition hover:text-gold">
                Récupérer ma commande
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gold">Contact & réseaux</h3>
          <p className="mb-2 text-sm text-sand/90">Présidente : {contact.presidentName}</p>
          <p className="mb-4 space-y-1 text-sm">
            <a href={contact.tel1} className="block transition hover:text-gold">
              {contact.phone1}
            </a>
            <a href={contact.tel2} className="block transition hover:text-gold">
              {contact.phone2}
            </a>
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="block transition hover:text-gold"
            >
              WhatsApp
            </a>
          </p>
          <div className="flex gap-4 text-sm">
            <a
              href={contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-gold"
            >
              Facebook
            </a>
            <a
              href={contact.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-gold"
            >
              TikTok
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-sand/10 py-5 text-center text-xs text-sand/60">
        © {new Date().getFullYear()} APPART — 24H AU VILLAGE. Tous droits réservés.
      </div>
    </footer>
  );
}
