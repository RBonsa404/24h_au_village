import { NextResponse } from "next/server";
import { getSalesDashboard } from "@/lib/analytics/sales-queries";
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

  const range = parseDateRange(new URL(request.url).searchParams);
  if (range === null) {
    return NextResponse.json({ error: "Dates invalides." }, { status: 400 });
  }

  const dashboard = await getSalesDashboard(range);
  return NextResponse.json(dashboard);
}
