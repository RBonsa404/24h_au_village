import Link from "next/link";
import { HeroBannerSlider } from "@/components/home/hero-banner-slider";
import { MarkdownContent } from "@/components/cms/markdown-content";
import { SectionHeader } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  blockText,
  blockTitle,
  getActiveBanners,
  getCmsPageBlocks,
  getPublishedAnnouncements,
} from "@/lib/cms/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, announcements, { blocks }] = await Promise.all([
    getActiveBanners(),
    getPublishedAnnouncements(3),
    getCmsPageBlocks("accueil"),
  ]);

  const highlights = [1, 2, 3]
    .map((n) => ({
      title: blockTitle(blocks, `highlight_${n}_title`, `Temps fort ${n}`),
      text: blockText(blocks, `highlight_${n}_text`, ""),
    }))
    .filter((h) => h.text);

  return (
    <>
      <HeroBannerSlider
        banners={banners.map((b) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          imagePath: b.imagePath,
          linkUrl: b.linkUrl,
        }))}
        cms={{
          badge: blockText(blocks, "hero_badge", "APPART — Burkina Faso"),
          title: blockText(blocks, "hero_title", "24 heures pour revivre le village en ville"),
          subtitle: blockText(
            blocks,
            "hero_subtitle",
            "Culture, transmission, vivre-ensemble et cohésion sociale — une expérience unique portée par l'association APPART.",
          ),
          primaryCtaHref: banners[0]?.linkUrl || "/billetterie",
          primaryCtaLabel: "Acheter un billet",
        }}
      />

      {highlights.length > 0 && (
        <section className="pattern-village relative bg-beige/50 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <SectionHeader
              label="Événement"
              title={blockText(blocks, "highlights_title", "Temps forts")}
            />
            <div className="grid gap-6 md:grid-cols-3">
              {highlights.map((item, i) => (
                <Card
                  key={item.title}
                  hover
                  className="card-elevated relative overflow-hidden border-earth/5 bg-village-white pt-8"
                >
                  <span
                    className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-forest via-gold to-terracotta"
                    style={{ opacity: 1 - i * 0.15 }}
                  />
                  <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest/10 text-sm font-bold text-forest">
                    {i + 1}
                  </span>
                  <h3 className="mb-2 text-xl font-semibold text-forest">{item.title}</h3>
                  <MarkdownContent content={item.text} className="text-warm-gray" />
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {announcements.length > 0 && (
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <SectionHeader label="Actualités" title="Dernières nouvelles" align="left" />
            <div className="grid gap-6 md:grid-cols-3">
              {announcements.map((a) => (
                <Card key={a.id} hover className="card-elevated flex flex-col border-earth/5">
                  <h3 className="text-lg font-semibold text-forest">{a.title}</h3>
                  {a.excerpt && (
                    <p className="mt-2 text-sm leading-relaxed text-warm-gray">{a.excerpt}</p>
                  )}
                  <MarkdownContent content={a.content} className="mt-3 flex-1 text-sm text-warm-gray" />
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-gradient-to-br from-forest via-forest-700 to-earth py-20 text-village-white">
        <div className="hero-grain pointer-events-none absolute inset-0 opacity-20" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-bold md:text-4xl">
            {blockText(blocks, "cta_title", "Rejoignez-nous")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-sand/90">
            {blockText(
              blocks,
              "cta_text",
              "Environ 3 000 participants attendus — réservez votre place dès maintenant.",
            )}
          </p>
          <Link href="/billetterie" className="mt-9 inline-block">
            <Button size="lg" className="shadow-xl shadow-black/20">
              Billetterie en ligne
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
