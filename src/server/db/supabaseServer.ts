import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Faltan variables NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  return { url, anonKey };
}

export function createPublicSupabaseClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function getBackendRpcSecret(): string {
  const secret = process.env.BACKEND_RPC_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("BACKEND_RPC_SECRET no está configurado en el servidor.");
  }
  return secret;
}

export async function callBackendRpc<T>(
  fnName: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const client = createPublicSupabaseClient();
  const { data, error } = await client.rpc(fnName, {
    p_secret: getBackendRpcSecret(),
    ...params,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as T;
}

export async function createAuthenticatedStorageClient(): Promise<SupabaseClient> {
  const client = createPublicSupabaseClient();
  const { error } = await client.auth.signInWithPassword({
    email: "storage-service@tiendajjtunja.internal",
    password: getBackendRpcSecret(),
  });

  if (error) {
    throw new Error(`No se pudo autenticar el servicio de almacenamiento: ${error.message}`);
  }

  return client;
}
