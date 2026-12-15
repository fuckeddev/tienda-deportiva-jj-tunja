import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import {
  deleteContactMessage,
  setContactMessageRead,
} from "@/server/services/adminService";
import { messagePatchSchema } from "@/server/validators/schemas";
import { extractUuidParam, handleRouteError } from "@/server/http";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const id = await extractUuidParam(context.params);
    const body = await request.json();
    const parsed = messagePatchSchema.parse(body);
    const updated = await setContactMessageRead(id, parsed.is_read);
    return NextResponse.json({ message: updated });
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
    await deleteContactMessage(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
