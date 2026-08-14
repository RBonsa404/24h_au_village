import { NextResponse } from "next/server";
import {
  buildSalesItemsCsv,
  buildSalesOrdersCsv,
  csvWithBom,
} from "@/lib/analytics/export-sales";
import { writeAuditLog } from "@/lib/audit/logger";
import { requireFinanceSession } from "@/lib/auth/api-auth";

function parseDateRange(searchParams: URLSearchParams) {
  const fromRaw = searchParams.get("from");
  const toRaw = searchParams.get("to");
  const from = fromRaw ? new Date(fromRaw) : undefined;
  const to = toRaw ? new Date(toRaw) : undefined;
  if (from && Number.isNaN(from.getTime())) return null;
  if (to && Number.isNaN(to.getTime())) return null;
  if (to) to.setHours(23, 59, 59, 999);
  return { from, to };
}

export async function GET(request: Request) {
  const authResult = await requireFinanceSession();
  if ("error" in authResult) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const { searchParams } = new URL(request.url);
  const range = parseDateRange(searchParams);
  if (range === null) {
    return NextResponse.json({ error: "Dates invalides." }, { status: 400 });
  }

  const scope = searchParams.get("scope") === "items" ? "items" : "orders";
  const content =
    scope === "items"
      ? await buildSalesItemsCsv(range)
      : await buildSalesOrdersCsv(range);

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null;

  await writeAuditLog({
    userId: authResult.session.user.id,
    action: "EXPORT_SALES",
    entity: "export",
    newValues: { scope, from: range?.from?.toISOString(), to: range?.to?.toISOString() },
    ipAddress: ip,
  });

  const stamp = new Date().toISOString().slice(0, 10);
  const filename =
    scope === "items"
      ? `ventes-lignes-24hv-${stamp}.csv`
      : `ventes-commandes-24hv-${stamp}.csv`;

  return new NextResponse(csvWithBom(content), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
