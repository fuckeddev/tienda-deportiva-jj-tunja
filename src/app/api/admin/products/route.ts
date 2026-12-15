import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { reorderItems, upsertProduct } from "@/server/services/adminService";
import { productSchema, reorderSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = productSchema.parse(body);
    const created = await upsertProduct({ ...parsed, id: null });
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = reorderSchema.parse(body);
    await reorderItems("products", parsed.ids);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
