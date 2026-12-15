import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { reorderItems, upsertHeroSlide } from "@/server/services/adminService";
import { heroSlideSchema, reorderSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = heroSlideSchema.parse(body);
    const created = await upsertHeroSlide({ ...parsed, id: null });
    return NextResponse.json({ slide: created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = reorderSchema.parse(body);
    await reorderItems("hero_slides", parsed.ids);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
