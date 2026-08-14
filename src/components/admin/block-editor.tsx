"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { updateCmsBlock } from "@/lib/cms/actions";

interface BlockEditorProps {
  pageSlug: string;
  blockKey: string;
  label: string;
  multiline?: boolean;
  initialContent: string;
}

export function BlockEditor({
  pageSlug,
  blockKey,
  label,
  multiline,
  initialContent,
}: BlockEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      try {
        await updateCmsBlock(pageSlug, blockKey, { content });
        setMessage("Enregistré — visible sur le site.");
        setTimeout(() => setMessage(""), 3000);
      } catch {
        setMessage("Erreur lors de l'enregistrement.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-earth/10 p-4">
      <h3 className="font-semibold text-earth">{label}</h3>
      <p className="text-xs text-warm-gray">Clé : {blockKey}</p>

      <div className="mt-3 space-y-3">
        <div>
          <Label>Contenu {multiline ? "(Markdown)" : ""}</Label>
          {multiline ? (
            <Textarea rows={5} value={content} onChange={(e) => setContent(e.target.value)} />
          ) : (
            <Input value={content} onChange={(e) => setContent(e.target.value)} />
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Button type="button" size="sm" onClick={save} disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        {message && <span className="text-sm text-success">{message}</span>}
      </div>
    </div>
  );
}
