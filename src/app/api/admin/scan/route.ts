import { NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit/logger";
import { requireScanSession } from "@/lib/auth/scan-auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { scanTicket } from "@/lib/ticket/scan-service";
import { scanTicketSchema } from "@/lib/validators/scan";

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: Request) {
  const authResult = await requireScanSession();
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`scan:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Trop de scans. Réessayez dans ${rate.retryAfterSec} s.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const parsed = scanTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Code billet invalide." }, { status: 400 });
  }

  const result = await scanTicket(parsed.data.ticketCode, authResult.session.user.id);

  const auditAction =
    result.outcome === "accepted"
      ? "TICKET_SCAN_ACCEPTED"
      : result.outcome === "already_used"
        ? "TICKET_SCAN_ALREADY_USED"
        : "TICKET_SCAN_REJECTED";

  await writeAuditLog({
    userId: authResult.session.user.id,
    action: auditAction,
    entity: "ticket",
    entityId: result.ticket?.code ?? parsed.data.ticketCode,
    newValues: { outcome: result.outcome, message: result.message },
    ipAddress: ip,
  });

  return NextResponse.json({
    ...result,
    ticket: result.ticket
      ? {
          ...result.ticket,
          usedAt: result.ticket.usedAt?.toISOString() ?? null,
        }
      : undefined,
  });
}
