"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { CartLink } from "@/components/cart/cart-link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/programme", label: "Programme" },
  { href: "/billetterie", label: "Billetterie" },
  { href: "/boutique", label: "Boutique" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItem({
  href,
  label,
  onClick,
  className,
}: {
  href: string;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const active = isActive(pathname, href);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-forest/12 text-forest"
          : "text-earth hover:bg-forest/8 hover:text-forest",
        className,
      )}
      aria-current={active ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

export function SiteNav({ whatsappHref }: { whatsappHref: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigation principale">
        {NAV_LINKS.map((link) => (
          <NavItem key={link.href} href={link.href} label={link.label} />
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <CartLink />
        <Link href="/billetterie" className="hidden sm:inline-flex">
          <Button variant="secondary" size="sm">
            Réserver
          </Button>
        </Link>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden rounded-xl p-2.5 text-forest transition-colors hover:bg-forest/8 md:inline-flex"
          aria-label="WhatsApp"
        >
          <Phone className="h-5 w-5" />
        </a>
        <button
          type="button"
          className="rounded-xl p-2.5 text-earth transition-colors hover:bg-sand/40 lg:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-earth-900/50 backdrop-blur-sm"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
          />
          <nav
            className="absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col gap-1 border-l border-earth/10 bg-village-white p-5 shadow-2xl"
            aria-label="Navigation mobile"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-earth">Menu</span>
              <button
                type="button"
                className="rounded-lg p-2 text-earth hover:bg-sand/40"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {NAV_LINKS.map((link) => (
              <NavItem
                key={link.href}
                href={link.href}
                label={link.label}
                onClick={() => setOpen(false)}
                className="px-4 py-3 text-base"
              />
            ))}
            <div className="mt-auto space-y-3 border-t border-earth/10 pt-5">
              <Link href="/billetterie" onClick={() => setOpen(false)}>
                <Button className="w-full">Réserver un billet</Button>
              </Link>
              <Link href="/commande" onClick={() => setOpen(false)} className="block text-center text-sm text-forest">
                Récupérer ma commande
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
