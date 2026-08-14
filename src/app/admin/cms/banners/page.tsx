import { prisma } from "@/lib/prisma";
import { BannersManager } from "@/components/admin/banners-manager";

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return <BannersManager initial={banners} />;
}
