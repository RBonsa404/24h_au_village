import type { Metadata } from "next";
import { MarkdownContent } from "@/components/cms/markdown-content";
import { PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getCmsPageBlocks } from "@/lib/cms/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getCmsPageBlocks("a-propos");
  return {
    title: page?.title ?? "À propos",
    description: page?.metaDescription ?? undefined,
  };
}

const SECTIONS = [
  { key: "intro", title: null },
  { key: "appart", title: "APPART" },
  { key: "concept", title: "Le concept 24H AU VILLAGE" },
  { key: "objectifs", title: "Nos objectifs" },
  { key: "presidente", title: "La Présidente" },
] as const;

export default async function AProposPage() {
  const { page, blocks } = await getCmsPageBlocks("a-propos");

  return (
    <PageShell>
      <PageHero
        label="L'association"
        title={page?.title ?? "À propos"}
        description="Découvrez APPART et la vision derrière 24H AU VILLAGE."
      />
      <PageContent size="md">
        <div className="space-y-12">
          {SECTIONS.map((section) => {
            const content = blocks[section.key]?.content;
            if (!content?.trim()) return null;
            return (
              <section
                key={section.key}
                className="rounded-2xl border border-earth/8 bg-village-white/80 p-6 md:p-8"
              >
                {section.title && (
                  <h2 className="mb-4 text-2xl font-bold text-forest">{section.title}</h2>
                )}
                <MarkdownContent content={content} />
              </section>
            );
          })}
        </div>
      </PageContent>
    </PageShell>
  );
}
