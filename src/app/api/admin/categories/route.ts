import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { reorderItems, upsertCategory } from "@/server/services/adminService";
import { categorySchema, reorderSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = categorySchema.parse(body);
    const created = await upsertCategory({ ...parsed, id: null });
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = reorderSchema.parse(body);
    await reorderItems("categories", parsed.ids);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
