import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import {
  deleteProduct,
  setProductActive,
  upsertProduct,
} from "@/server/services/adminService";
import { productSchema, productToggleSchema } from "@/server/validators/schemas";
import { extractUuidParam, handleRouteError } from "@/server/http";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const id = await extractUuidParam(context.params);
    const body = await request.json();
    const parsed = productSchema.parse(body);
    const updated = await upsertProduct({ ...parsed, id });
    return NextResponse.json({ product: updated });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const id = await extractUuidParam(context.params);
    const body = await request.json();
    const parsed = productToggleSchema.parse(body);
    const updated = await setProductActive(id, parsed.is_active);
    return NextResponse.json({ product: updated });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const id = await extractUuidParam(context.params);
    await deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
