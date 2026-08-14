"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";

export function CartLink() {
  const [count, setCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => setCount(data.itemCount ?? 0))
      .catch(() => setCount(0));
  }, [pathname]);

  return (
    <Link
      href="/panier"
      className="relative rounded-lg p-2 text-earth transition-colors hover:bg-sand/40 hover:text-forest"
      aria-label={`Panier${count > 0 ? `, ${count} article(s)` : ""}`}
    >
      <ShoppingCart className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-earth-900">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
