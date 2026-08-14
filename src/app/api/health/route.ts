import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload: {
    status: string;
    db: string;
    version: string;
    timestamp: string;
  } = {
    status: "ok",
    db: "unknown",
    version: process.env.npm_package_version ?? "0.1.0",
    timestamp: new Date().toISOString(),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    payload.db = "connected";
  } catch {
    payload.status = "degraded";
    payload.db = "error";
    return NextResponse.json(payload, { status: 503 });
  }

  return NextResponse.json(payload);
}
