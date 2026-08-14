import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ className, hover, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-earth/8 bg-village-white/90 p-6 backdrop-blur-sm",
        hover &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-forest/15 hover:shadow-lg hover:shadow-earth/8",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
