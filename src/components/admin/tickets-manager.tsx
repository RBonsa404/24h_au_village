"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { deleteTicketType, saveTicketType } from "@/lib/catalog/actions";
import { formatFcfa } from "@/lib/utils";

export type TicketAdminRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  quota: number | null;
  soldCount: number;
  saleStartsAt: Date | null;
  saleEndsAt: Date | null;
  isActive: boolean;
  sortOrder: number;
};

function toDatetimeLocal(d: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TicketsManager({ initial, readOnly }: { initial: TicketAdminRow[]; readOnly?: boolean }) {
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (readOnly) return;
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      await saveTicketType({
        id: (fd.get("id") as string) || undefined,
        name: fd.get("name") as string,
        slug: (fd.get("slug") as string) || undefined,
        description: (fd.get("description") as string) || undefined,
        price: Number(fd.get("price")),
        quota: fd.get("quota") ? Number(fd.get("quota")) : null,
        saleStartsAt: (fd.get("saleStartsAt") as string) || undefined,
        saleEndsAt: (fd.get("saleEndsAt") as string) || undefined,
        isActive: fd.get("isActive") === "on",
        sortOrder: Number(fd.get("sortOrder") || 0),
      });
      window.location.reload();
    });
  }

  function remove(id: string) {
    if (readOnly || !confirm("Supprimer ce type de billet ?")) return;
    startTransition(async () => {
      await deleteTicketType(id);
      window.location.reload();
    });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Types de billets</h2>
      <p className="mt-2 text-sm text-warm-gray">Prix en FCFA. Quota vide = illimité.</p>

      {!readOnly && (
        <form onSubmit={submit} className="mt-8 space-y-3 rounded-xl border border-dashed border-forest/30 p-4">
          <p className="font-medium text-forest">Nouveau billet</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>Nom</Label><Input name="name" required placeholder="VIP" /></div>
            <div><Label>Slug (optionnel)</Label><Input name="slug" placeholder="vip" /></div>
            <div><Label>Prix FCFA</Label><Input name="price" type="number" min={0} required /></div>
            <div><Label>Quota</Label><Input name="quota" type="number" min={0} placeholder="Illimité si vide" /></div>
          </div>
          <div><Label>Description</Label><Textarea name="description" rows={2} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>Vente dès</Label><Input name="saleStartsAt" type="datetime-local" /></div>
            <div><Label>Vente jusqu&apos;à</Label><Input name="saleEndsAt" type="datetime-local" /></div>
          </div>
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
        {initial.map((t) => (
          <li key={t.id} className="rounded-xl border border-earth/10 p-4">
            <div className="mb-3 flex flex-wrap justify-between gap-2 text-sm text-warm-gray">
              <span>Vendus : {t.soldCount}{t.quota !== null ? ` / ${t.quota}` : ""}</span>
              <span>{formatFcfa(t.price)}</span>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <input type="hidden" name="id" value={t.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Nom</Label><Input name="name" defaultValue={t.name} required disabled={readOnly} /></div>
                <div><Label>Slug</Label><Input name="slug" defaultValue={t.slug} disabled={readOnly} /></div>
                <div><Label>Prix</Label><Input name="price" type="number" defaultValue={t.price} required disabled={readOnly} /></div>
                <div><Label>Quota</Label><Input name="quota" type="number" defaultValue={t.quota ?? ""} disabled={readOnly} /></div>
              </div>
              <div><Label>Description</Label><Textarea name="description" rows={2} defaultValue={t.description ?? ""} disabled={readOnly} /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>Vente dès</Label><Input name="saleStartsAt" type="datetime-local" defaultValue={toDatetimeLocal(t.saleStartsAt)} disabled={readOnly} /></div>
                <div><Label>Vente jusqu&apos;à</Label><Input name="saleEndsAt" type="datetime-local" defaultValue={toDatetimeLocal(t.saleEndsAt)} disabled={readOnly} /></div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div><Label>Ordre</Label><Input name="sortOrder" type="number" defaultValue={t.sortOrder} className="w-24" disabled={readOnly} /></div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="isActive" defaultChecked={t.isActive} disabled={readOnly} /> Actif
                </label>
                {!readOnly && (
                  <>
                    <Button type="submit" size="sm" disabled={pending}>Enregistrer</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => remove(t.id)} disabled={pending}>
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
