# Design system — 24H AU VILLAGE

## Palette

| Token | Hex | Usage |
|---|---|---|
| forest | `#2E7D32` | Primaire, liens, titres |
| earth | `#5D4037` | Secondaire, footer, texte fort |
| sand | `#D4A574` | Fonds chaleureux |
| terracotta | `#C75B39` | Accents culturels |
| gold | `#F4B942` | CTA principaux |
| village-white | `#FAF7F2` | Fond page |
| beige | `#F5EDE4` | Sections alternées |
| warm-gray | `#8D7B6E` | Texte secondaire |
| earth-900 | `#3E2723` | Corps de texte |
| success | `#388E3C` | Validation |
| error | `#C62828` | Erreur |
| warning | `#EF6C00` | Alerte |

Dégradé signature : `from-forest to-earth` (135deg)

## Typographie

- **Corps** : DM Sans
- **Titres** : Fraunces (serif chaleureux)

## Composants UI

`src/components/ui/` — Button, Card (+ phases suivantes : Input, Modal, Badge…)

## 3D & fallback

- Scène village : `src/components/scenes/village-scene.tsx` (R3F)
- Détection WebGL + `prefers-reduced-motion` + hardware faible → fallback 2D CSS
- Lazy-load via `dynamic()` Next.js

## Logo

Fichiers dans `public/assets/logo/`. Voir README du dossier.

- Header : `logo-header.png` (h ~56–80px, `object-contain`)
- Footer : `logo-footer.png`
- PDF filigrane : `logo-watermark-10pct.png` à 10% opacité
- OG : `og-social-share-1200x630.png`

**Ne jamais étirer** le logo. Zone de protection autour du visuel.

## Mobile-first

- Navigation compacte < 1024px
- Touch targets ≥ 44px
- Hero min-height 70vh, texte lisible sur dégradé
