import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { deleteFaq, upsertFaq } from "@/server/services/adminService";
import { faqSchema } from "@/server/validators/schemas";
import { extractUuidParam, handleRouteError } from "@/server/http";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const id = await extractUuidParam(context.params);
    const body = await request.json();
    const parsed = faqSchema.parse(body);
    const updated = await upsertFaq({ ...parsed, id });
    return NextResponse.json({ faq: updated });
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
    await deleteFaq(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
