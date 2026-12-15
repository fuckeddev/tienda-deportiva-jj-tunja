import { verifyPassword } from "@/server/auth/password";
import { signAdminToken } from "@/server/auth/jwt";
import { callBackendRpc } from "@/server/db/supabaseServer";
import type { AdminSessionUser } from "@/lib/types";
import { AuthError } from "@/server/auth/guard";

interface DbAdminRecord {
  id: string;
  email: string;
  username: string;
  full_name: string;
  password_hash: string;
  role: "ADMIN";
}

export async function authenticateAdmin(
  identifier: string,
  password: string
): Promise<{ user: AdminSessionUser; token: string }> {
  const record = await callBackendRpc<DbAdminRecord | null>(
    "srv_get_admin_by_identifier",
    { p_identifier: identifier }
  );

  if (!record || record.role !== "ADMIN") {
    throw new AuthError("Credenciales inválidas.", 401);
  }

  const valid = await verifyPassword(password, record.password_hash);
  if (!valid) {
    throw new AuthError("Credenciales inválidas.", 401);
  }

  const user: AdminSessionUser = {
    id: record.id,
    email: record.email,
    username: record.username,
    fullName: record.full_name,
    role: "ADMIN",
  };

  const token = await signAdminToken(user);
  return { user, token };
}
