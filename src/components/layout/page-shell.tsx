import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
  /** Affiche le fond ambiant subtil (désactivé sur l'accueil hero) */
  ambient?: boolean;
};

export function PageShell({ children, className, ambient = true }: PageShellProps) {
  return (
    <div className={cn("relative min-h-full", className)}>
      {ambient && <div className="page-ambient pointer-events-none absolute inset-0" aria-hidden />}
      <div className="relative">{children}</div>
    </div>
  );
}

type PageHeroProps = {
  label?: string;
  title: string;
  description?: string;
  className?: string;
  compact?: boolean;
};

export function PageHero({ label, title, description, className, compact }: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-earth/10 bg-gradient-to-br from-forest-900 via-forest-700 to-earth",
        compact ? "py-10 md:py-12" : "py-14 md:py-20",
        className,
      )}
    >
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        {label && (
          <p className="text-sm font-semibold uppercase tracking-widest text-gold/90">{label}</p>
        )}
        <h1
          className={cn(
            "font-bold text-village-white",
            label ? "mt-2" : "",
            compact ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl",
          )}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-sand/90">{description}</p>
        )}
        <div className="mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-gold to-terracotta" />
      </div>
    </section>
  );
}

const CONTENT_WIDTH = {
  sm: "max-w-md",
  md: "max-w-3xl",
  lg: "max-w-4xl",
  xl: "max-w-6xl",
} as const;

type PageContentProps = {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof CONTENT_WIDTH;
};

export function PageContent({ children, className, size = "xl" }: PageContentProps) {
  return (
    <div className={cn("mx-auto px-4 py-12 md:px-6 md:py-16", CONTENT_WIDTH[size], className)}>
      {children}
    </div>
  );
}

type SectionHeaderProps = {
  label?: string;
  title: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeader({
  label,
  title,
  align = "center",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "mb-10",
        align === "center" ? "text-center" : "text-left",
        className,
      )}
    >
      {label && (
        <p className="text-sm font-semibold uppercase tracking-widest text-forest">{label}</p>
      )}
      <h2 className={cn("font-bold text-earth", label ? "mt-2 text-3xl md:text-4xl" : "text-3xl md:text-4xl")}>
        {title}
      </h2>
      <div
        className={cn(
          "mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-gold to-terracotta",
          align === "center" && "mx-auto",
        )}
      />
    </div>
  );
}

type EmptyStateProps = {
  children: React.ReactNode;
  className?: string;
};

export function EmptyState({ children, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-earth/15 bg-beige/40 p-10 text-center text-warm-gray",
        className,
      )}
    >
      {children}
    </div>
  );
}
