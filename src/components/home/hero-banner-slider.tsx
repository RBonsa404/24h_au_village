"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { HeroScene } from "@/components/scenes/hero-scene";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type BannerSlide = {
  id: string;
  title: string;
  subtitle?: string | null;
  imagePath?: string | null;
  linkUrl?: string | null;
};

export type HeroCmsContent = {
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaHref: string;
  primaryCtaLabel: string;
};

type Props = {
  banners: BannerSlide[];
  cms: HeroCmsContent;
};

const INTERVAL_MS = 7000;

export function HeroBannerSlider({ banners, cms }: Props) {
  const reduceMotion = useReducedMotion();
  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: "default",
            title: cms.title,
            subtitle: cms.subtitle,
            imagePath: null,
            linkUrl: cms.primaryCtaHref,
          },
        ];

  const [index, setIndex] = useState(0);
  const count = slides.length;
  const current = slides[index]!;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (reduceMotion || count <= 1) return;
    const t = setInterval(next, INTERVAL_MS);
    return () => clearInterval(t);
  }, [next, count, reduceMotion]);

  const title = current.title || cms.title;
  const subtitle = current.subtitle || cms.subtitle;
  const ctaHref = current.linkUrl || cms.primaryCtaHref;

  return (
    <section className="relative min-h-[min(92vh,940px)] overflow-hidden">
      <HeroScene />

      {/* Images bannière par-dessus la scène */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={current.id + index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.9, ease: "easeInOut" }}
          >
            {current.imagePath ? (
              <div className="absolute inset-0">
                <Image
                  src={current.imagePath}
                  alt=""
                  fill
                  className={cn(
                    "object-cover opacity-50",
                    !reduceMotion && "hero-ken-burns",
                  )}
                  priority={index === 0}
                  sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-forest-900/75 via-forest/20 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-earth-900/60 via-transparent to-transparent" />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Contenu */}
      <div className="relative z-10 mx-auto flex min-h-[min(92vh,940px)] max-w-6xl flex-col justify-end px-4 pb-14 pt-28 md:px-6 md:pb-20 md:pt-36">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${current.id}-${index}`}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-village-white/20 bg-village-white/10 px-4 py-1.5 text-sm font-medium text-village-white shadow-lg backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_var(--gold)]" />
              {cms.badge}
            </p>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-village-white drop-shadow-sm md:text-6xl lg:text-7xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand/95 md:text-xl">
                {subtitle}
              </p>
            )}
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href={ctaHref}>
                <Button size="lg" className="shadow-lg shadow-gold/20">
                  {cms.primaryCtaLabel}
                </Button>
              </Link>
              <Link href="/programme">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-village-white/35 bg-village-white/5 text-village-white backdrop-blur-sm hover:border-gold hover:bg-village-white/10 hover:text-gold"
                >
                  Voir le programme
                </Button>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Contrôles slider */}
        {count > 1 && (
          <div className="mt-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    i === index
                      ? "w-8 bg-gold"
                      : "w-2 bg-village-white/40 hover:bg-village-white/70",
                  )}
                  aria-label={`Diapositive ${i + 1}`}
                  aria-current={i === index}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={prev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-village-white/25 bg-village-white/10 text-village-white backdrop-blur-sm transition hover:bg-village-white/20"
                aria-label="Précédent"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-village-white/25 bg-village-white/10 text-village-white backdrop-blur-sm transition hover:bg-village-white/20"
                aria-label="Suivant"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ligne décorative bas */}
      <div className="absolute bottom-0 left-0 right-0 z-10 h-1 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
    </section>
  );
}
