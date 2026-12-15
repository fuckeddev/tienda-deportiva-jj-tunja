import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { updateStoreSettings } from "@/server/services/adminService";
import { storeSettingsSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = storeSettingsSchema.parse(body);
    const settings = await updateStoreSettings(parsed);
    return NextResponse.json({ settings });
  } catch (err) {
    return handleRouteError(err);
  }
}
