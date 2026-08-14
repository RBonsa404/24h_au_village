/** Libellés catégories — sans dépendance Prisma (safe client). */
export const PRODUCT_CATEGORY_LABELS = {
  MERCHANDISE: "Boutique",
  STAND: "Stands exposants",
} as const;

export type ProductCategoryKey = keyof typeof PRODUCT_CATEGORY_LABELS;
