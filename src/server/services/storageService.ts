import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createAuthenticatedStorageClient } from "@/server/db/supabaseServer";
import { ValidationError } from "@/server/http";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

const ALLOWED_FOLDERS = new Set(["products", "hero", "general"]);

export async function uploadCatalogImage(
  file: File,
  rawFolder = "general"
): Promise<{ url: string; storagePath: string; driver: "local" | "supabase" }> {
  const mime = file.type.toLowerCase();
  const ext = ALLOWED_MIME_EXT[mime];
  if (!ext) {
    throw new ValidationError(
      "Formato de imagen no permitido. Usa JPG, PNG, WEBP, AVIF o SVG."
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new ValidationError("La imagen debe pesar entre 1 byte y 8 MB.");
  }

  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "general";
  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const relativePath = `${folder}/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (process.env.STORAGE_DRIVER === "local") {
    const targetDir = path.join(process.cwd(), "public", "uploads", folder);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, fileName), buffer);
    return {
      url: `/uploads/${relativePath}`,
      storagePath: relativePath,
      driver: "local",
    };
  }

  const supabase = await createAuthenticatedStorageClient();
  const { error: uploadErr } = await supabase.storage
    .from("catalog-images")
    .upload(relativePath, buffer, {
      contentType: mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Error subiendo imagen a Storage: ${uploadErr.message}`);
  }

  const { data } = supabase.storage
    .from("catalog-images")
    .getPublicUrl(relativePath);

  return {
    url: data.publicUrl,
    storagePath: relativePath,
    driver: "supabase",
  };
}
