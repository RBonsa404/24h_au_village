"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { deleteAnnouncement, saveAnnouncement } from "@/lib/cms/actions";

type AnnouncementRow = {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  isPublished: boolean;
};

export function AnnouncementsManager({ initial }: { initial: AnnouncementRow[] }) {
  const [items, setItems] = useState(initial);
  const [pending, startTransition] = useTransition();

  function edit(item?: AnnouncementRow) {
    const draft: AnnouncementRow = item ?? {
      id: "",
      title: "",
      excerpt: "",
      content: "",
      isPublished: false,
    };

    const title = prompt("Titre", draft.title);
    if (title === null) return;
    const excerpt = prompt("Extrait (court)", draft.excerpt ?? "") ?? "";
    const content = prompt("Contenu (Markdown)", draft.content);
    if (content === null) return;
    const isPublished = confirm("Publier cette actualité ?");

    startTransition(async () => {
      await saveAnnouncement({
        id: draft.id || undefined,
        title,
        excerpt,
        content,
        isPublished,
      });
      window.location.reload();
    });
  }

  function remove(id: string) {
    if (!confirm("Supprimer cette actualité ?")) return;
    startTransition(async () => {
      await deleteAnnouncement(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-earth">Actualités</h2>
        <Button size="sm" onClick={() => edit()} disabled={pending}>
          Nouvelle actualité
        </Button>
      </div>

      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl border border-earth/10 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-earth">{item.title}</p>
                {item.excerpt && <p className="mt-1 text-sm text-warm-gray">{item.excerpt}</p>}
                <span
                  className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${
                    item.isPublished ? "bg-success/10 text-success" : "bg-warm-gray/10 text-warm-gray"
                  }`}
                >
                  {item.isPublished ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="outline" onClick={() => edit(item)} disabled={pending}>
                  Modifier
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(item.id)} disabled={pending}>
                  Supprimer
                </Button>
              </div>
            </div>
          </li>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-warm-gray">Aucune actualité pour le moment.</p>
        )}
      </ul>
    </div>
  );
}
