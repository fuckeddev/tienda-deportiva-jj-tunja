import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/server/auth/jwt";
import { handleRouteError } from "@/server/http";
import {
  isBotUserAgent,
  recordAnalyticsEvent,
} from "@/server/services/analyticsService";
import { analyticsTrackSchema } from "@/server/validators/schemas";

export async function POST(request: NextRequest) {
  try {
    const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (adminCookie) {
      const adminSession = await verifyAdminToken(adminCookie);
      if (adminSession?.role === "ADMIN") {
        return NextResponse.json({ ok: true, skipped: "admin" });
      }
    }

    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBotUserAgent(userAgent)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const body = await request.json();
    const parsed = analyticsTrackSchema.parse(body);

    if (
      parsed.path.startsWith("/panel") ||
      parsed.path.startsWith("/acceso")
    ) {
      return NextResponse.json({ ok: true, skipped: "private_route" });
    }

    await recordAnalyticsEvent({
      visitorId: parsed.visitor_id,
      eventType: parsed.event_type,
      path: parsed.path,
      referrer: parsed.referrer,
      utmSource: parsed.utm_source,
      productId: parsed.product_id,
      productName: parsed.product_name,
      userAgent,
      ownHost: request.headers.get("host") ?? "",
      countryHeader: request.headers.get("x-vercel-ip-country"),
      cityHeader: request.headers.get("x-vercel-ip-city"),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
