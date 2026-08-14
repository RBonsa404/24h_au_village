"use server";

import { revalidatePath } from "next/cache";
import { ProductCategory } from "@/generated/prisma/client";
import { auth } from "@/lib/auth/config";
import { canManageCatalog } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";

async function requireCatalogAuth() {
  const session = await auth();
  if (!session?.user || !canManageCatalog(session.user.role)) {
    throw new Error("Non autorisé");
  }
  return session;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function revalidateCatalog() {
  revalidatePath("/billetterie");
  revalidatePath("/boutique");
  revalidatePath("/panier");
}

export async function saveTicketType(data: {
  id?: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  quota?: number | null;
  saleStartsAt?: string;
  saleEndsAt?: string;
  isActive: boolean;
  sortOrder: number;
}) {
  await requireCatalogAuth();

  const slug = data.slug?.trim() || slugify(data.name);
  const payload = {
    name: data.name,
    slug,
    description: data.description ?? null,
    price: data.price,
    quota: data.quota ?? null,
    saleStartsAt: data.saleStartsAt ? new Date(data.saleStartsAt) : null,
    saleEndsAt: data.saleEndsAt ? new Date(data.saleEndsAt) : null,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };

  if (data.id) {
    await prisma.ticketType.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.ticketType.create({ data: payload });
  }

  revalidateCatalog();
}

export async function deleteTicketType(id: string) {
  await requireCatalogAuth();
  await prisma.ticketType.delete({ where: { id } });
  revalidateCatalog();
}

export async function saveProduct(data: {
  id?: string;
  name: string;
  slug?: string;
  category: ProductCategory;
  description?: string;
  price: number;
  stock: number;
  imagePath?: string;
  isActive: boolean;
  sortOrder: number;
}) {
  await requireCatalogAuth();

  const slug = data.slug?.trim() || slugify(data.name);
  const payload = {
    name: data.name,
    slug,
    category: data.category,
    description: data.description ?? null,
    price: data.price,
    stock: data.stock,
    imagePath: data.imagePath ?? null,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };

  if (data.id) {
    await prisma.product.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.product.create({ data: payload });
  }

  revalidateCatalog();
}

export async function deleteProduct(id: string) {
  await requireCatalogAuth();
  await prisma.product.delete({ where: { id } });
  revalidateCatalog();
}
