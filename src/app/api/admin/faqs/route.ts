import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { reorderItems, upsertFaq } from "@/server/services/adminService";
import { faqSchema, reorderSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = faqSchema.parse(body);
    const created = await upsertFaq({ ...parsed, id: null });
    return NextResponse.json({ faq: created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = reorderSchema.parse(body);
    await reorderItems("faqs", parsed.ids);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
