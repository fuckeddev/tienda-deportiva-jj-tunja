"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

export const ADMIN_DEVICE_STORAGE_KEY = "jj_admin_device";

export default function StoreAnalytics() {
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
          if (
            typeof window !== "undefined" &&
            window.localStorage.getItem(ADMIN_DEVICE_STORAGE_KEY) === "1"
          ) {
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
