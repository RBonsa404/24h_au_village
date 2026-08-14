import Link from "next/link";
import { CMS_PAGE_BLOCKS } from "@/lib/cms/page-blocks";

export default function CmsPagesListPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Pages & blocs</h2>
      <p className="mt-2 text-warm-gray">Modifiez le contenu des pages publiques par blocs.</p>

      <ul className="mt-8 space-y-3">
        {Object.entries(CMS_PAGE_BLOCKS).map(([slug, config]) => (
          <li key={slug}>
            <Link
              href={`/admin/cms/pages/${slug}`}
              className="flex items-center justify-between rounded-xl border border-earth/10 px-4 py-3 hover:bg-beige/30"
            >
              <span className="font-medium text-earth">{config.label}</span>
              <span className="text-sm text-warm-gray">/{slug === "accueil" ? "" : slug}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
