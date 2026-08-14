import { cn } from "@/lib/utils";

interface HeroFallbackProps {
  loading?: boolean;
}

/** Chargement hero — même palette que HeroAtmosphere. */
export function HeroFallback({ loading }: HeroFallbackProps) {
  return (
    <div
      className={cn(
        "absolute inset-0 overflow-hidden",
        loading && "animate-pulse",
      )}
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-br from-forest-700 via-forest to-earth" />
      <div className="hero-grain absolute inset-0 opacity-30" />
    </div>
  );
}
