import { cookies } from "next/headers";
import type { AdminSessionUser } from "@/lib/types";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "./jwt";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function getAuthenticatedAdmin(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export async function requireAdminSession(): Promise<AdminSessionUser> {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    throw new AuthError("No autenticado. Inicia sesión como administrador.", 401);
  }
  if (session.role !== "ADMIN") {
    throw new AuthError("Acceso restringido al rol ADMIN.", 403);
  }
  return session;
}
