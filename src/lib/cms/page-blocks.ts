/** Définition des blocs CMS éditables par page (clé → libellé admin). */
export const CMS_PAGE_BLOCKS: Record<
  string,
  { label: string; blocks: { key: string; label: string; multiline?: boolean }[] }
> = {
  accueil: {
    label: "Page d'accueil",
    blocks: [
      { key: "hero_badge", label: "Badge hero" },
      { key: "hero_title", label: "Titre principal" },
      { key: "hero_subtitle", label: "Sous-titre hero", multiline: true },
      { key: "highlights_title", label: "Titre section temps forts" },
      { key: "highlight_1_title", label: "Temps fort 1 — titre" },
      { key: "highlight_1_text", label: "Temps fort 1 — texte", multiline: true },
      { key: "highlight_2_title", label: "Temps fort 2 — titre" },
      { key: "highlight_2_text", label: "Temps fort 2 — texte", multiline: true },
      { key: "highlight_3_title", label: "Temps fort 3 — titre" },
      { key: "highlight_3_text", label: "Temps fort 3 — texte", multiline: true },
      { key: "cta_title", label: "CTA — titre" },
      { key: "cta_text", label: "CTA — texte", multiline: true },
    ],
  },
  "a-propos": {
    label: "À propos",
    blocks: [
      { key: "intro", label: "Introduction", multiline: true },
      { key: "appart", label: "Présentation APPART", multiline: true },
      { key: "concept", label: "Le concept 24H AU VILLAGE", multiline: true },
      { key: "objectifs", label: "Objectifs", multiline: true },
      { key: "presidente", label: "La Présidente — Bonsa Mariam", multiline: true },
    ],
  },
};
