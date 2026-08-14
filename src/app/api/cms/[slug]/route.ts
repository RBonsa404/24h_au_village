import { NextResponse } from "next/server";
import { getCmsPageBlocks } from "@/lib/cms/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const data = await getCmsPageBlocks(slug);

  if (!data.page) {
    return NextResponse.json({ error: "Page introuvable" }, { status: 404 });
  }

  return NextResponse.json(data);
}
