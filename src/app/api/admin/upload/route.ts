import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/server/auth/guard";
import { uploadCatalogImage } from "@/server/services/storageService";
import { handleRouteError, ValidationError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "general");

    if (!(file instanceof File)) {
      throw new ValidationError("Adjunta un archivo de imagen en el campo 'file'.");
    }

    const uploaded = await uploadCatalogImage(file, folder);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
