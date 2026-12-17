import type {
  AnalyticsDashboardPayload,
  AnalyticsEventType,
  AnalyticsRange,
} from "@/lib/types";
import { callBackendRpc } from "@/server/db/supabaseServer";

const BOT_UA_REGEX =
  /bot|crawler|spider|crawling|headless|lighthouse|pagespeed|uptimerobot|pingdom|curl\/|wget\/|python-requests|axios\/|node-fetch|undici|vercel-screenshot|facebookexternalhit|whatsapp\/[0-9].*preview/i;

export function isBotUserAgent(ua: string): boolean {
  if (!ua || !ua.trim()) return true;
  return BOT_UA_REGEX.test(ua);
}

export function parseDeviceType(ua: string): "mobile" | "tablet" | "desktop" {
  const lower = ua.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(lower)) {
    return "tablet";
  }
  if (
    /mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(lower)
  ) {
    return "mobile";
  }
  return "desktop";
}

export function parseOsName(ua: string): string {
  const lower = ua.toLowerCase();
  if (lower.includes("android")) return "Android";
  if (/iphone|ipad|ipod/.test(lower)) return "iOS";
  if (lower.includes("windows")) return "Windows";
  if (lower.includes("mac os x") || lower.includes("macintosh")) return "macOS";
  if (lower.includes("cros")) return "ChromeOS";
  if (lower.includes("linux")) return "Linux";
  return "Otro";
}

export function parseBrowserName(
  ua: string,
  deviceType: "mobile" | "tablet" | "desktop"
): string {
  const lower = ua.toLowerCase();
  const isMob = deviceType !== "desktop";

  if (lower.includes("instagram")) return "Instagram App";
  if (/fban|fbav|fb_iab/.test(lower)) return "Facebook App";
  if (/musical_ly|tiktok|bytedance/.test(lower)) return "TikTok App";
  if (lower.includes("whatsapp")) return "WhatsApp";
  if (/edg\/|edga\/|edgios\//.test(lower)) return "Edge";
  if (/opr\/|opera/.test(lower)) return "Opera";
  if (lower.includes("crios/")) return "Chrome Mobile";
  if (/fxios\/|firefox\//.test(lower)) return "Firefox";
  if (lower.includes("chrome/")) return isMob ? "Chrome Mobile" : "Chrome";
  if (lower.includes("safari/")) return isMob ? "Mobile Safari" : "Safari";
  return "Otro";
}

function extractCleanReferrerHost(referrer: string, ownHost: string): string {
  if (!referrer) return "";
  try {
    const parsed = new URL(referrer);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const cleanOwn = ownHost.toLowerCase().split(":")[0].replace(/^www\./, "");
    if (
      !host ||
      host === cleanOwn ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith("tienda-deportiva-jj-tunja.vercel.app")
    ) {
      return "";
    }
    return host;
  } catch {
    return "";
  }
}

function classifyChannel(
  referrerHost: string,
  utmSource: string,
  browserName: string
): string {
  const utm = utmSource.toLowerCase().trim();
  const host = referrerHost.toLowerCase();

  if (
    utm.includes("qr") ||
    host.includes("qr") ||
    host.includes("me-qr") ||
    host.includes("qrco.de")
  ) {
    return "Código QR";
  }
  if (
    utm.includes("instagram") ||
    utm === "ig" ||
    host.includes("instagram.com") ||
    browserName === "Instagram App"
  ) {
    return "Instagram";
  }
  if (
    utm.includes("tiktok") ||
    host.includes("tiktok.com") ||
    browserName === "TikTok App"
  ) {
    return "TikTok";
  }
  if (
    utm.includes("facebook") ||
    utm === "fb" ||
    host.includes("facebook.com") ||
    host.includes("fb.com") ||
    browserName === "Facebook App"
  ) {
    return "Facebook";
  }
  if (
    utm.includes("whatsapp") ||
    utm === "wa" ||
    host.includes("whatsapp.com") ||
    host.includes("wa.me") ||
    browserName === "WhatsApp"
  ) {
    return "WhatsApp";
  }
  if (utm.includes("google") || host.includes("google.")) {
    return "Google";
  }
  if (!host && !utm) {
    return "Directo / WhatsApp";
  }
  return utm || host;
}

export function decodeGeoCity(rawCityHeader: string | null): string {
  if (!rawCityHeader) return "";
  try {
    return decodeURIComponent(rawCityHeader).trim();
  } catch {
    return rawCityHeader.trim();
  }
}

export async function recordAnalyticsEvent(input: {
  visitorId: string;
  eventType: AnalyticsEventType;
  path: string;
  referrer: string;
  utmSource: string;
  productId?: string | null;
  productName?: string;
  userAgent: string;
  ownHost: string;
  countryHeader: string | null;
  cityHeader: string | null;
}): Promise<void> {
  const deviceType = parseDeviceType(input.userAgent);
  const osName = parseOsName(input.userAgent);
  const browserName = parseBrowserName(input.userAgent, deviceType);
  const referrerHost = extractCleanReferrerHost(input.referrer, input.ownHost);
  const channel = classifyChannel(referrerHost, input.utmSource, browserName);
  const country = (input.countryHeader || "CO").trim().toUpperCase();
  const city = decodeGeoCity(input.cityHeader);

  await callBackendRpc("srv_record_analytics_event", {
    p_payload: {
      visitor_id: input.visitorId,
      event_type: input.eventType,
      path: input.path || "/",
      referrer_host: referrerHost,
      channel,
      device_type: deviceType,
      os_name: osName,
      browser_name: browserName,
      country,
      city,
      product_id: input.productId ?? null,
      product_name: input.productName ?? "",
    },
  });
}

const VALID_RANGES = new Set<AnalyticsRange>([
  "since_reset",
  "today",
  "7d",
  "30d",
]);

export function normalizeAnalyticsRange(raw: string | null): AnalyticsRange {
  if (raw && VALID_RANGES.has(raw as AnalyticsRange)) {
    return raw as AnalyticsRange;
  }
  return "since_reset";
}

export async function getAnalyticsDashboard(
  range: AnalyticsRange
): Promise<AnalyticsDashboardPayload> {
  return callBackendRpc<AnalyticsDashboardPayload>(
    "srv_get_analytics_dashboard",
    { p_range: range }
  );
}

export async function resetAnalyticsDashboard(): Promise<{ reset_at: string }> {
  return callBackendRpc<{ reset_at: string }>("srv_reset_analytics");
}
