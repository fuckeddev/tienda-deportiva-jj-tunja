import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { handleRouteError } from "@/server/http";
import {
  getAnalyticsDashboard,
  normalizeAnalyticsRange,
} from "@/server/services/analyticsService";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireAdminSession();
    const range = normalizeAnalyticsRange(
      request.nextUrl.searchParams.get("range")
    );
    const dashboard = await getAnalyticsDashboard(range);
    return NextResponse.json(dashboard);
  } catch (err) {
    return handleRouteError(err);
  }
}
