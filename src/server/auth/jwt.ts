import { SignJWT, jwtVerify } from "jose";
import type { AdminSessionUser } from "@/lib/types";

export const ADMIN_COOKIE_NAME = "jj_admin_token";

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET no está configurado correctamente.");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(user: AdminSessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretBytes());
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<AdminSessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.username !== "string" ||
      payload.role !== "ADMIN"
    ) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      username: payload.username,
      fullName:
        typeof payload.fullName === "string"
          ? payload.fullName
          : payload.username,
      role: "ADMIN",
    };
  } catch {
    return null;
  }
}

export function getAdminCookieOptions(maxAge = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
