"use client";

import { ProductCategory } from "@/generated/prisma/client";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { deleteProduct, saveProduct } from "@/lib/catalog/actions";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/catalog/constants";
import { formatFcfa } from "@/lib/utils";

export type ProductAdminRow = {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string | null;
  price: number;
  stock: number;
  imagePath: string | null;
  isActive: boolean;
  sortOrder: number;
};

export function ProductsManager({ initial, readOnly }: { initial: ProductAdminRow[]; readOnly?: boolean }) {
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (readOnly) return;
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      await saveProduct({
        id: (fd.get("id") as string) || undefined,
        name: fd.get("name") as string,
        slug: (fd.get("slug") as string) || undefined,
        category: fd.get("category") as ProductCategory,
        description: (fd.get("description") as string) || undefined,
        price: Number(fd.get("price")),
        stock: Number(fd.get("stock")),
        imagePath: (fd.get("imagePath") as string) || undefined,
        isActive: fd.get("isActive") === "on",
        sortOrder: Number(fd.get("sortOrder") || 0),
      });
      window.location.reload();
    });
  }

  function remove(id: string) {
    if (readOnly || !confirm("Supprimer ce produit ?")) return;
    startTransition(async () => {
      await deleteProduct(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Produits & stands</h2>

      {!readOnly && (
        <form onSubmit={submit} className="mt-8 space-y-3 rounded-xl border border-dashed border-forest/30 p-4">
          <p className="font-medium text-forest">Nouveau produit</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>Nom</Label><Input name="name" required /></div>
            <div><Label>Slug</Label><Input name="slug" /></div>
            <div>
              <Label>Catégorie</Label>
              <select name="category" className="w-full rounded-lg border border-earth/20 px-3 py-2" required>
                {Object.entries(PRODUCT_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div><Label>Prix FCFA</Label><Input name="price" type="number" min={0} required /></div>
            <div><Label>Stock</Label><Input name="stock" type="number" min={0} required /></div>
            <div><Label>Image (chemin)</Label><Input name="imagePath" placeholder="/assets/..." /></div>
          </div>
          <div><Label>Description</Label><Textarea name="description" rows={2} /></div>
          <div className="flex gap-4">
            <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={0} className="w-24" /></div>
            <label className="flex items-center gap-2 pt-6 text-sm">
              <input type="checkbox" name="isActive" defaultChecked /> Actif
            </label>
          </div>
          <Button type="submit" size="sm" disabled={pending}>Créer</Button>
        </form>
      )}

      <ul className="mt-8 space-y-6">
        {initial.map((p) => (
          <li key={p.id} className="rounded-xl border border-earth/10 p-4">
            <p className="mb-2 text-sm text-warm-gray">
              {PRODUCT_CATEGORY_LABELS[p.category]} — {formatFcfa(p.price)} — stock {p.stock}
            </p>
            <form onSubmit={submit} className="space-y-3">
              <input type="hidden" name="id" value={p.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Nom</Label><Input name="name" defaultValue={p.name} required disabled={readOnly} /></div>
                <div><Label>Slug</Label><Input name="slug" defaultValue={p.slug} disabled={readOnly} /></div>
                <div>
                  <Label>Catégorie</Label>
                  <select name="category" defaultValue={p.category} disabled={readOnly} className="w-full rounded-lg border border-earth/20 px-3 py-2">
                    {Object.entries(PRODUCT_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div><Label>Prix</Label><Input name="price" type="number" defaultValue={p.price} required disabled={readOnly} /></div>
                <div><Label>Stock</Label><Input name="stock" type="number" defaultValue={p.stock} required disabled={readOnly} /></div>
                <div><Label>Image</Label><Input name="imagePath" defaultValue={p.imagePath ?? ""} disabled={readOnly} /></div>
              </div>
              <div><Label>Description</Label><Textarea name="description" rows={2} defaultValue={p.description ?? ""} disabled={readOnly} /></div>
              <div className="flex flex-wrap gap-3">
                <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={p.sortOrder} className="w-24" disabled={readOnly} /></div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isActive" defaultChecked={p.isActive} disabled={readOnly} /> Actif
                </label>
                {!readOnly && (
                  <>
                    <Button type="submit" size="sm" disabled={pending}>Enregistrer</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => remove(p.id)} disabled={pending}>
                      Supprimer
                    </Button>
                  </>
                )}
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
