import type { StoreSettings } from "./types";

export function extractGoogleMapsEmbedSrc(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/<iframe/i.test(trimmed)) {
    const match = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    if (match?.[1]) {
      return match[1].trim();
    }
  }
  return trimmed;
}

export function isSafeGoogleMapsEmbedUrl(raw: string): boolean {
  const clean = raw.trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === "https:" &&
      (host === "google.com" || host.endsWith(".google.com")) &&
      parsed.pathname.startsWith("/maps")
    );
  } catch {
    return false;
  }
}

export function resolveMapEmbedUrl(
  settings: Pick<
    StoreSettings,
    "maps_embed_url" | "maps_url" | "store_address" | "city"
  >
): string | null {
  const rawEmbed = extractGoogleMapsEmbedSrc(settings.maps_embed_url ?? "");
  const rawDirect = (settings.maps_url ?? "").trim();

  if (!rawEmbed && !rawDirect) return null;

  if (rawEmbed && isSafeGoogleMapsEmbedUrl(rawEmbed)) {
    return rawEmbed;
  }

  if (rawDirect) {
    const coordMatch = rawDirect.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordMatch) {
      return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=16&output=embed`;
    }

    try {
      const parsed = new URL(rawDirect);
      const qParam = parsed.searchParams.get("q");
      if (qParam?.trim()) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam.trim())}&z=16&output=embed`;
      }
    } catch {
      // Fallback below
    }

    const placeMatch = rawDirect.match(/\/maps\/place\/([^/]+)/);
    if (placeMatch?.[1]) {
      const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
      if (decoded) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(decoded)}&z=16&output=embed`;
      }
    }
  }

  const fallbackQuery = `${settings.store_address}, ${settings.city}`.trim();
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery || "Tunja, Boyacá")}&z=16&output=embed`;
}

export function resolveMapDirectUrl(
  settings: Pick<
    StoreSettings,
    "maps_url" | "maps_embed_url" | "store_address" | "city"
  >
): string | null {
  const rawDirect = (settings.maps_url ?? "").trim();
  const rawEmbed = extractGoogleMapsEmbedSrc(settings.maps_embed_url ?? "");

  if (rawDirect) {
    try {
      const parsed = new URL(rawDirect);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return rawDirect;
      }
    } catch {
      // Fallback below
    }
  }

  if (rawEmbed) {
    const fallbackQuery = `${settings.store_address}, ${settings.city}`.trim();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery || "Tunja, Boyacá")}`;
  }

  return null;
}
