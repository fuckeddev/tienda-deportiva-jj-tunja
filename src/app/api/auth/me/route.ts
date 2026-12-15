import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/server/auth/guard";
import { handleRouteError } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedAdmin();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch (err) {
    return handleRouteError(err);
  }
}
