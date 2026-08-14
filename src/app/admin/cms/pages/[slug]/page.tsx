import { notFound } from "next/navigation";
import { BlockEditor } from "@/components/admin/block-editor";
import { CMS_PAGE_BLOCKS } from "@/lib/cms/page-blocks";
import { prisma } from "@/lib/prisma";

export default async function CmsPageEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = CMS_PAGE_BLOCKS[slug];
  if (!config) notFound();

  const page = await prisma.cmsPage.findUnique({
    where: { slug },
    include: { blocks: true },
  });

  const blockMap = Object.fromEntries(
    (page?.blocks ?? []).map((b) => [b.key, b]),
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">{config.label}</h2>
      <p className="mt-2 text-sm text-warm-gray">
        Les changements sont publiés immédiatement sur le site public.
      </p>

      <div className="mt-8 space-y-4">
        {config.blocks.map((block) => (
          <BlockEditor
            key={block.key}
            pageSlug={slug}
            blockKey={block.key}
            label={block.label}
            multiline={block.multiline}
            initialContent={blockMap[block.key]?.content ?? ""}
          />
        ))}
      </div>
    </div>
  );
}
