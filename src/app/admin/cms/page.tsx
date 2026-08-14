import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function CmsDashboardPage() {
  const [pages, announcements, programCount, banners] = await Promise.all([
    prisma.cmsPage.count(),
    prisma.announcement.count({ where: { isPublished: true } }),
    prisma.programItem.count({ where: { isPublished: true } }),
    prisma.banner.count({ where: { isActive: true } }),
  ]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Tableau de bord CMS</h2>
      <p className="mt-2 text-warm-gray">
        Gérez le contenu public sans redéploiement. Les modifications sont visibles immédiatement.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          { label: "Pages CMS", value: pages, href: "/admin/cms/pages" },
          { label: "Actualités publiées", value: announcements, href: "/admin/cms/announcements" },
          { label: "Activités programme", value: programCount, href: "/admin/cms/program" },
          { label: "Bannières actives", value: banners, href: "/admin/cms/banners" },
        ].map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className="rounded-xl border border-earth/10 bg-beige/30 p-5 transition-shadow hover:shadow-md"
          >
            <p className="text-3xl font-bold text-forest">{stat.value}</p>
            <p className="text-sm text-earth">{stat.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
