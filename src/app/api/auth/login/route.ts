import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAdminCookieOptions } from "@/server/auth/jwt";
import { authenticateAdmin } from "@/server/services/authService";
import { loginSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.parse(body);
    const { user, token } = await authenticateAdmin(
      parsed.identifier,
      parsed.password
    );

    const response = NextResponse.json({ user });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return response;
  } catch (err) {
    return handleRouteError(err);
  }
}
