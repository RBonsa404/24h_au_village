"use client";

import { cn } from "@/lib/utils";

type HeroAtmosphereProps = {
  className?: string;
  /** minimal = fond uni pour la scène 3D ; full = version 2D complète */
  minimal?: boolean;
  full?: boolean;
};

/** Fond atmosphérique — dégradés, orbes, grain. */
export function HeroAtmosphere({
  className,
  minimal = false,
  full = false,
}: HeroAtmosphereProps) {
  const showRich = full || (!minimal && !full);

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      {minimal ? (
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900 via-forest-800 to-forest-700" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900 via-forest-700 to-earth-900" />
      )}

      {showRich && (
        <>
          <div className="hero-orb hero-orb-a absolute -left-[10%] top-[5%] h-[50vh] w-[50vh] rounded-full bg-gold/15 blur-3xl" />
          <div className="hero-orb hero-orb-b absolute -right-[8%] top-[15%] h-[40vh] w-[40vh] rounded-full bg-terracotta/10 blur-3xl" />
          <div className="hero-orb hero-orb-c absolute bottom-[5%] left-[20%] h-[30vh] w-[30vh] rounded-full bg-sand/10 blur-3xl" />
        </>
      )}

      {full && (
        <>
          <svg
            className="absolute bottom-0 left-0 right-0 h-[40%] w-full opacity-35"
            viewBox="0 0 1440 300"
            preserveAspectRatio="xMidYMax slice"
          >
            <path
              fill="var(--earth-900)"
              d="M0,200 L0,300 L1440,300 L1440,170 Q1100,150 900,185 T450,195 T0,200 Z"
            />
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-earth-900/80 to-transparent" />
        </>
      )}

      <div className={cn("hero-grain absolute inset-0", minimal ? "opacity-[0.15]" : "opacity-[0.22]")} />
      {!minimal && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,transparent_0%,rgba(10,46,13,0.45)_100%)]" />
      )}
    </div>
  );
}
