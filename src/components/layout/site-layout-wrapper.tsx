"use client";

import { usePathname } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/layout/site-chrome";
import type { SiteSettingsMap } from "@/lib/cms/queries";

export function SiteLayoutWrapper({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: SiteSettingsMap;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </>
  );
}
