import type { AnalyticsEventType } from "@/lib/types";

export const ADMIN_DEVICE_STORAGE_KEY = "jj_admin_device";
const VISITOR_ID_STORAGE_KEY = "jj_visitor_id";
const SESSION_REFERRER_KEY = "jj_initial_ref";
const SESSION_UTM_KEY = "jj_initial_utm";

let memoryVisitorId: string | null = null;

function generateVisitorId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
    if (existing && existing.length >= 6) {
      return existing;
    }
    const created = generateVisitorId();
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, created);
    return created;
  } catch {
    if (!memoryVisitorId) {
      memoryVisitorId = generateVisitorId();
    }
    return memoryVisitorId;
  }
}

export function isMarkedAsAdminDevice(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ADMIN_DEVICE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getSessionAttribution(): { referrer: string; utmSource: string } {
  let referrer = typeof document !== "undefined" ? document.referrer || "" : "";
  let utmSource = "";

  try {
    const params = new URLSearchParams(window.location.search);
    utmSource =
      params.get("utm_source") ||
      params.get("source") ||
      params.get("ref") ||
      (params.has("qr") ? "qr" : "");

    const storedRef = window.sessionStorage.getItem(SESSION_REFERRER_KEY);
    if (storedRef !== null) {
      referrer = storedRef;
    } else {
      window.sessionStorage.setItem(SESSION_REFERRER_KEY, referrer);
    }

    const storedUtm = window.sessionStorage.getItem(SESSION_UTM_KEY);
    if (utmSource) {
      window.sessionStorage.setItem(SESSION_UTM_KEY, utmSource);
    } else if (storedUtm) {
      utmSource = storedUtm;
    }
  } catch {
    // Ignorar si sessionStorage está restringido
  }

  return { referrer, utmSource };
}

export function trackStoreEvent(
  eventType: AnalyticsEventType,
  extra?: { productId?: string | null; productName?: string }
): void {
  if (typeof window === "undefined") return;

  const pathname = window.location.pathname || "/";
  if (pathname.startsWith("/panel") || pathname.startsWith("/acceso")) {
    return;
  }
  if (isMarkedAsAdminDevice()) {
    return;
  }

  const { referrer, utmSource } = getSessionAttribution();
  const payload = JSON.stringify({
    visitor_id: getOrCreateVisitorId(),
    event_type: eventType,
    path: pathname,
    referrer,
    utm_source: utmSource,
    product_id: extra?.productId ?? null,
    product_name: extra?.productName ?? "",
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const queued = navigator.sendBeacon("/api/analytics/track", blob);
      if (queued) return;
    }
  } catch {
    // Fallback a fetch con keepalive
  }

  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // Silencioso para no afectar la experiencia del cliente
  });
}
