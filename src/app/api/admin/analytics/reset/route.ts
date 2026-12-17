import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { handleRouteError } from "@/server/http";
import { resetAnalyticsDashboard } from "@/server/services/analyticsService";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await requireAdminSession();
    const result = await resetAnalyticsDashboard();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return handleRouteError(err);
  }
}
