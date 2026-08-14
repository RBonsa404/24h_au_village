import { auth } from "@/lib/auth/config";
import { canManageCatalog } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { ProductsManager } from "@/components/admin/products-manager";

export default async function AdminProductsPage() {
  const session = await auth();
  const products = await prisma.product.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <ProductsManager
      initial={products}
      readOnly={!canManageCatalog(session?.user?.role)}
    />
  );
}
