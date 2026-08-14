"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { deleteBanner, saveBanner } from "@/lib/cms/actions";

export type BannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  imagePath: string | null;
  linkUrl: string | null;
  sortOrder: number;
  isActive: boolean;
};

export function BannersManager({ initial }: { initial: BannerRow[] }) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      await saveBanner({
        id: (fd.get("id") as string) || undefined,
        title: fd.get("title") as string,
        subtitle: (fd.get("subtitle") as string) || undefined,
        imagePath: (fd.get("imagePath") as string) || undefined,
        linkUrl: (fd.get("linkUrl") as string) || undefined,
        sortOrder: Number(fd.get("sortOrder") || 0),
        isActive: fd.get("isActive") === "on",
      });
      window.location.reload();
    });
  }

  function remove(id: string) {
    if (!confirm("Supprimer cette bannière ?")) return;
    startTransition(async () => {
      await deleteBanner(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Bannières accueil</h2>
      <p className="mt-2 text-sm text-warm-gray">
        Image : chemin relatif (ex. /assets/logo/og-social-share-1200x630.png) ou URL.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3 rounded-xl border border-dashed border-forest/30 p-4">
        <p className="font-medium text-forest">Nouvelle bannière</p>
        <div><Label>Titre</Label><Input name="title" required /></div>
        <div><Label>Sous-titre</Label><Input name="subtitle" /></div>
        <div><Label>Image (chemin ou URL)</Label><Input name="imagePath" /></div>
        <div><Label>Lien (optionnel)</Label><Input name="linkUrl" placeholder="/billetterie" /></div>
        <div className="flex gap-4">
          <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={0} className="w-24" /></div>
          <label className="flex items-center gap-2 pt-6 text-sm">
            <input type="checkbox" name="isActive" defaultChecked /> Active
          </label>
        </div>
        <Button type="submit" size="sm" disabled={pending}>Ajouter</Button>
      </form>

      <ul className="mt-8 space-y-4">
        {initial.map((b) => (
          <li key={b.id} className="rounded-xl border border-earth/10 p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="hidden" name="id" value={b.id} />
              <div><Label>Titre</Label><Input name="title" defaultValue={b.title} required /></div>
              <div><Label>Sous-titre</Label><Input name="subtitle" defaultValue={b.subtitle ?? ""} /></div>
              <div><Label>Image</Label><Input name="imagePath" defaultValue={b.imagePath ?? ""} /></div>
              <div><Label>Lien</Label><Input name="linkUrl" defaultValue={b.linkUrl ?? ""} /></div>
              <div className="flex flex-wrap gap-3">
                <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={b.sortOrder} className="w-24" /></div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isActive" defaultChecked={b.isActive} /> Active
                </label>
                <Button type="submit" size="sm" disabled={pending}>Enregistrer</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => remove(b.id)} disabled={pending}>
                  Supprimer
                </Button>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
