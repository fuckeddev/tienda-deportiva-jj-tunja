import { NextResponse } from "next/server";
import { getPublicCatalog } from "@/server/services/catalogService";
import { handleRouteError } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const catalog = await getPublicCatalog();
    return NextResponse.json(catalog);
  } catch (err) {
    return handleRouteError(err);
  }
}
