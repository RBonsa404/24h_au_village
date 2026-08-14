"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/config";
import { canManageCms, canManageSettings } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

async function requireCmsAuth() {
  const session = await auth();
  if (!session?.user || !canManageCms(session.user.role)) {
    throw new Error("Non autorisé");
  }
  return session;
}

function revalidatePublicCms() {
  revalidatePath("/");
  revalidatePath("/a-propos");
  revalidatePath("/programme");
}

export async function updateCmsBlock(
  pageSlug: string,
  blockKey: string,
  data: { title?: string; content: string },
) {
  await requireCmsAuth();

  const page = await prisma.cmsPage.findUnique({ where: { slug: pageSlug } });
  if (!page) throw new Error("Page introuvable");

  await prisma.cmsBlock.upsert({
    where: { pageId_key: { pageId: page.id, key: blockKey } },
    update: { title: data.title ?? null, content: data.content },
    create: {
      pageId: page.id,
      key: blockKey,
      title: data.title ?? null,
      content: data.content,
      sortOrder: 0,
    },
  });

  revalidatePublicCms();
}

export async function updateCmsPageMeta(
  slug: string,
  data: { title?: string; metaDescription?: string; isPublished?: boolean },
) {
  await requireCmsAuth();

  await prisma.cmsPage.update({
    where: { slug },
    data,
  });

  revalidatePublicCms();
}

export async function saveAnnouncement(data: {
  id?: string;
  title: string;
  excerpt?: string;
  content: string;
  isPublished: boolean;
}) {
  const session = await requireCmsAuth();

  if (data.id) {
    await prisma.announcement.update({
      where: { id: data.id },
      data: {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        isPublished: data.isPublished,
        publishedAt: data.isPublished ? new Date() : null,
      },
    });
  } else {
    await prisma.announcement.create({
      data: {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        isPublished: data.isPublished,
        publishedAt: data.isPublished ? new Date() : null,
        authorId: session.user.id,
      },
    });
  }

  revalidatePath("/");
}

export async function deleteAnnouncement(id: string) {
  await requireCmsAuth();
  await prisma.announcement.delete({ where: { id } });
  revalidatePath("/");
}

export async function saveProgramItem(data: {
  id?: string;
  dayLabel: string;
  startTime: string;
  endTime?: string;
  title: string;
  location?: string;
  description?: string;
  sortOrder: number;
  isPublished: boolean;
}) {
  const session = await requireCmsAuth();

  const payload = {
    dayLabel: data.dayLabel,
    startTime: data.startTime,
    endTime: data.endTime ?? null,
    title: data.title,
    location: data.location ?? null,
    description: data.description ?? null,
    sortOrder: data.sortOrder,
    isPublished: data.isPublished,
    authorId: session.user.id,
  };

  if (data.id) {
    await prisma.programItem.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.programItem.create({ data: payload });
  }

  revalidatePath("/programme");
}

export async function deleteProgramItem(id: string) {
  await requireCmsAuth();
  await prisma.programItem.delete({ where: { id } });
  revalidatePath("/programme");
}

export async function saveBanner(data: {
  id?: string;
  title: string;
  subtitle?: string;
  imagePath?: string;
  linkUrl?: string;
  sortOrder: number;
  isActive: boolean;
}) {
  const session = await requireCmsAuth();

  const payload = {
    title: data.title,
    subtitle: data.subtitle ?? null,
    imagePath: data.imagePath ?? null,
    linkUrl: data.linkUrl ?? null,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
    authorId: session.user.id,
  };

  if (data.id) {
    await prisma.banner.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.banner.create({ data: payload });
  }

  revalidatePath("/");
}

export async function deleteBanner(id: string) {
  await requireCmsAuth();
  await prisma.banner.delete({ where: { id } });
  revalidatePath("/");
}

export async function saveSiteSettings(settings: Record<string, string>) {
  const session = await auth();
  if (!session?.user || !canManageSettings(session.user.role)) {
    throw new Error("Non autorisé");
  }

  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  revalidatePath("/", "layout");
}
