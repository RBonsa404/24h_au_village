import { NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { verifyOrderDownloadAccess } from "@/lib/orders/download-access";
import { ensureOrderDocuments } from "@/lib/pdf/document-service";
import { readStoredPdf } from "@/lib/pdf/read-file";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone");
  const token = searchParams.get("token");

  const order = await prisma.order.findUnique({
    where: { id },
    include: { receipt: true },
  });

  if (!order || order.status !== OrderStatus.PAID || !order.receipt) {
    return NextResponse.json({ error: "Reçu introuvable." }, { status: 404 });
  }

  if (!verifyOrderDownloadAccess(order, { phone, token })) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    const docs = await ensureOrderDocuments(order.id);
    const buffer = await readStoredPdf(docs.receiptPath);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="recu-${order.receipt.receiptNumber}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Impossible de générer le PDF." }, { status: 500 });
  }
}
