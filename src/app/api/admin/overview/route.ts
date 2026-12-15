import { NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { getAdminOverview } from "@/server/services/adminService";
import { handleRouteError } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminSession();
    const overview = await getAdminOverview();
    return NextResponse.json(overview);
  } catch (err) {
    return handleRouteError(err);
  }
}
