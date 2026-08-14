"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { deleteProgramItem, saveProgramItem } from "@/lib/cms/actions";

export type ProgramRow = {
  id: string;
  dayLabel: string;
  startTime: string;
  endTime: string | null;
  title: string;
  location: string | null;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
};

export function ProgramManager({ initial }: { initial: ProgramRow[] }) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      await saveProgramItem({
        id: (fd.get("id") as string) || undefined,
        dayLabel: fd.get("dayLabel") as string,
        startTime: fd.get("startTime") as string,
        endTime: (fd.get("endTime") as string) || undefined,
        title: fd.get("title") as string,
        location: (fd.get("location") as string) || undefined,
        description: (fd.get("description") as string) || undefined,
        sortOrder: Number(fd.get("sortOrder") || 0),
        isPublished: fd.get("isPublished") === "on",
      });
      window.location.reload();
    });
  }

  function remove(id: string) {
    if (!confirm("Supprimer cette activité ?")) return;
    startTransition(async () => {
      await deleteProgramItem(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Programme</h2>
      <p className="mt-2 text-warm-gray">Activités affichées sur /programme</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-3 rounded-xl border border-dashed border-forest/30 p-4">
        <p className="font-medium text-forest">Ajouter une activité</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><Label>Jour</Label><Input name="dayLabel" placeholder="Jour J" required /></div>
          <div><Label>Heure début</Label><Input name="startTime" placeholder="08:00" required /></div>
          <div><Label>Heure fin</Label><Input name="endTime" placeholder="10:00" /></div>
          <div><Label>Lieu</Label><Input name="location" placeholder="Place centrale" /></div>
        </div>
        <div><Label>Titre</Label><Input name="title" required /></div>
        <div><Label>Description</Label><Textarea name="description" rows={2} /></div>
        <div className="flex items-center gap-4">
          <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={0} className="w-24" /></div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPublished" defaultChecked /> Publié
          </label>
        </div>
        <Button type="submit" size="sm" disabled={pending}>Ajouter</Button>
      </form>

      <ul className="mt-8 space-y-4">
        {initial.map((item) => (
          <li key={item.id} className="rounded-xl border border-earth/10 p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="hidden" name="id" value={item.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Jour</Label><Input name="dayLabel" defaultValue={item.dayLabel} required /></div>
                <div><Label>Début</Label><Input name="startTime" defaultValue={item.startTime} required /></div>
                <div><Label>Fin</Label><Input name="endTime" defaultValue={item.endTime ?? ""} /></div>
                <div><Label>Lieu</Label><Input name="location" defaultValue={item.location ?? ""} /></div>
              </div>
              <div><Label>Titre</Label><Input name="title" defaultValue={item.title} required /></div>
              <div><Label>Description</Label><Textarea name="description" rows={2} defaultValue={item.description ?? ""} /></div>
              <div className="flex flex-wrap items-center gap-3">
                <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={item.sortOrder} className="w-24" /></div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isPublished" defaultChecked={item.isPublished} /> Publié
                </label>
                <Button type="submit" size="sm" disabled={pending}>Enregistrer</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => remove(item.id)} disabled={pending}>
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
