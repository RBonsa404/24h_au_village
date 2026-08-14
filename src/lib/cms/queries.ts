import { prisma } from "@/lib/prisma";
import { SITE_CONTACT, SOCIAL_LINKS } from "@/lib/site-config";

export type SiteSettingsMap = {
  contact_phone_1: string;
  contact_phone_2: string;
  contact_president: string;
  social_facebook: string;
  social_tiktok: string;
  whatsapp: string;
  footer_tagline: string;
};

const DEFAULT_SETTINGS: SiteSettingsMap = {
  contact_phone_1: "+22671635688",
  contact_phone_2: "+22674093661",
  contact_president: SITE_CONTACT.presidentName,
  social_facebook: SOCIAL_LINKS.facebook,
  social_tiktok: SOCIAL_LINKS.tiktok,
  whatsapp: SITE_CONTACT.whatsapp,
  footer_tagline:
    "Événement porté par APPART — Association pour la Promotion de l'Art et de l'Artisanat d'art, Burkina Faso.",
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      const key = row.key as keyof SiteSettingsMap;
      if (key in map) map[key] = row.value;
    }
    return map;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getActiveBanners() {
  try {
    return await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getPublishedAnnouncements(limit = 6) {
  try {
    return await prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      take: limit,
    });
  } catch {
    return [];
  }
}

export async function getPublishedProgram() {
  try {
    return await prisma.programItem.findMany({
      where: { isPublished: true },
      orderBy: [{ dayLabel: "asc" }, { sortOrder: "asc" }, { startTime: "asc" }],
    });
  } catch {
    return [];
  }
}

export type CmsBlocksMap = Record<string, { title: string | null; content: string }>;

export async function getCmsPageBlocks(slug: string): Promise<{
  page: { title: string; metaDescription: string | null } | null;
  blocks: CmsBlocksMap;
}> {
  try {
    const page = await prisma.cmsPage.findUnique({
      where: { slug, isPublished: true },
      include: { blocks: { orderBy: { sortOrder: "asc" } } },
    });

    if (!page) return { page: null, blocks: {} };

    const blocks: CmsBlocksMap = {};
    for (const block of page.blocks) {
      blocks[block.key] = { title: block.title, content: block.content };
    }

    return {
      page: { title: page.title, metaDescription: page.metaDescription },
      blocks,
    };
  } catch {
    return { page: null, blocks: {} };
  }
}

export function blockText(blocks: CmsBlocksMap, key: string, fallback = ""): string {
  return blocks[key]?.content?.trim() || fallback;
}

export function blockTitle(blocks: CmsBlocksMap, key: string, fallback = ""): string {
  return blocks[key]?.title?.trim() || fallback;
}
