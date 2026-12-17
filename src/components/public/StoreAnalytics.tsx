"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import {
  ADMIN_DEVICE_STORAGE_KEY,
  isMarkedAsAdminDevice,
  trackStoreEvent,
} from "@/lib/analyticsClient";

export { ADMIN_DEVICE_STORAGE_KEY };

export default function StoreAnalytics() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number } | null>(null);

  useEffect(() => {
    const currentPath = pathname || "/";
    if (currentPath.startsWith("/panel") || currentPath.startsWith("/acceso")) {
      return;
    }
    const now = Date.now();
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.path === currentPath &&
      now - lastTrackedRef.current.ts < 2500
    ) {
      return;
    }
    lastTrackedRef.current = { path: currentPath, ts: now };
    trackStoreEvent("pageview");
  }, [pathname]);

  return (
    <Analytics
      beforeSend={(event: BeforeSendEvent) => {
        try {
          const parsed = new URL(event.url);
          if (
            parsed.pathname.startsWith("/panel") ||
            parsed.pathname.startsWith("/acceso")
          ) {
            return null;
          }
          if (isMarkedAsAdminDevice()) {
            return null;
          }
        } catch {
          // Ignorar errores de URL o almacenamiento local
        }
        return event;
      }}
    />
  );
}
