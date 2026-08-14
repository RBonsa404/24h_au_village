"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "header" | "footer" | "compact";
  className?: string;
  href?: string;
};

const SOURCES = {
  header: "/assets/logo/logo-header.png",
  footer: "/assets/logo/logo-footer.png",
  compact: "/assets/logo/logo-header-compact.png",
} as const;

function Wordmark({ variant }: { variant: "header" | "footer" | "compact" }) {
  const onDark = variant === "footer" || variant === "header" || variant === "compact";
  return (
    <div
      className={cn(
        "flex flex-col leading-none",
        variant === "compact" ? "gap-0" : "gap-0.5",
      )}
    >
      <span
        className={cn(
          "font-display font-bold tracking-tight",
          variant === "compact" ? "text-lg" : "text-xl md:text-2xl",
          onDark ? "text-village-white" : "text-forest",
        )}
      >
        24H
      </span>
      <span
        className={cn(
          "font-sans font-semibold uppercase tracking-[0.2em]",
          variant === "compact" ? "text-[9px]" : "text-[10px] md:text-xs",
          onDark ? "text-gold" : "text-earth",
        )}
      >
        Au Village
      </span>
    </div>
  );
}

export function BrandLogo({ variant = "header", className, href = "/" }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);
  const src = SOURCES[variant === "compact" ? "compact" : variant];
  const onDark = variant === "footer";

  const inner = (
    <div
      className={cn(
        "group relative flex items-center",
        variant === "header" && "rounded-2xl bg-gradient-to-br from-forest to-forest-700 p-2 shadow-md ring-1 ring-forest-600/30",
        variant === "compact" && "rounded-xl bg-gradient-to-br from-forest to-forest-700 p-1.5 shadow-sm",
        variant === "footer" && "rounded-xl bg-earth-900/50 p-2 ring-1 ring-sand/10",
        className,
      )}
    >
      {!imgError ? (
        <Image
          src={src}
          alt="24H AU VILLAGE — APPART"
          width={variant === "compact" ? 120 : 160}
          height={variant === "compact" ? 40 : 56}
          className={cn(
            "w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]",
            variant === "header" && "h-10 mix-blend-screen md:h-11",
            variant === "compact" && "h-8 mix-blend-screen",
            variant === "footer" && "h-12 mix-blend-screen brightness-110",
            /* Logo fond noir → fond foncé + screen = intégration propre */
          )}
          onError={() => setImgError(true)}
          priority={variant === "header"}
        />
      ) : (
        <Wordmark variant={variant === "compact" ? "compact" : onDark ? "footer" : "header"} />
      )}
    </div>
  );

  return (
    <Link href={href} className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 rounded-2xl">
      {inner}
    </Link>
  );
}
