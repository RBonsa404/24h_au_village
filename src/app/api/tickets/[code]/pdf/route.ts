import { NextResponse } from "next/server";
import { OrderStatus } from "@/generated/prisma/client";
import { verifyOrderDownloadAccess } from "@/lib/orders/download-access";
import { ensureOrderDocuments } from "@/lib/pdf/document-service";
import { readStoredPdf } from "@/lib/pdf/read-file";
import { ticketRelativePath } from "@/lib/pdf/storage";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone");
  const token = searchParams.get("token");

  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode: code },
    include: {
      orderItem: {
        include: {
          order: true,
        },
      },
    },
  });

  const order = ticket?.orderItem.order;
  if (!ticket || !order || order.status !== OrderStatus.PAID) {
    return NextResponse.json({ error: "Billet introuvable." }, { status: 404 });
  }

  if (!verifyOrderDownloadAccess(order, { phone, token })) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  try {
    if (!ticket.pdfPath) {
      await ensureOrderDocuments(order.id);
    }
    const relativePath = ticket.pdfPath ?? ticketRelativePath(ticket.ticketCode);
    const buffer = await readStoredPdf(relativePath);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="billet-${ticket.ticketCode}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Impossible de générer le PDF." }, { status: 500 });
  }
}
