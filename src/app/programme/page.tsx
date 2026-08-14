import type { Metadata } from "next";
import { MarkdownContent } from "@/components/cms/markdown-content";
import { EmptyState, PageContent, PageHero, PageShell } from "@/components/layout/page-shell";
import { getCmsPageBlocks, getPublishedProgram } from "@/lib/cms/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getCmsPageBlocks("programme");
  return {
    title: page?.title ?? "Programme",
    description: page?.metaDescription ?? undefined,
  };
}

export default async function ProgrammePage() {
  const [items, { page, blocks }] = await Promise.all([
    getPublishedProgram(),
    getCmsPageBlocks("programme"),
  ]);

  const intro = blocks.intro?.content;
  const byDay = items.reduce<Record<string, typeof items>>((acc, item) => {
    (acc[item.dayLabel] ??= []).push(item);
    return acc;
  }, {});

  return (
    <PageShell>
      <PageHero
        label="Agenda"
        title={page?.title ?? "Programme & activités"}
        description="Musique, artisanat, gastronomie et transmission culturelle — 24 heures d'immersion."
      />
      <PageContent size="lg">
        {intro?.trim() && (
          <div className="mb-12 rounded-2xl border border-earth/8 bg-village-white/80 p-6 md:p-8">
            <MarkdownContent content={intro} />
          </div>
        )}

        <div className="space-y-12">
          {Object.entries(byDay).map(([day, dayItems]) => (
            <section key={day}>
              <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-forest">
                <span className="h-2 w-2 rounded-full bg-gold" />
                {day}
              </h2>
              <ol className="relative space-y-0 border-l-2 border-gold/40 pl-8">
                {dayItems.map((item) => (
                  <li key={item.id} className="relative pb-10 last:pb-0">
                    <span className="absolute -left-[1.65rem] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs font-bold text-earth-900">
                      •
                    </span>
                    <time className="text-sm font-semibold text-terracotta">
                      {item.startTime}
                      {item.endTime ? ` – ${item.endTime}` : ""}
                    </time>
                    <h3 className="mt-1 text-xl font-semibold text-earth">{item.title}</h3>
                    {item.location && (
                      <p className="text-sm text-forest">{item.location}</p>
                    )}
                    {item.description && (
                      <div className="mt-2">
                        <MarkdownContent content={item.description} />
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}

          {items.length === 0 && (
            <EmptyState>Le programme sera publié prochainement.</EmptyState>
          )}
        </div>
      </PageContent>
    </PageShell>
  );
}
