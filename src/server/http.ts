import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { AuthError } from "@/server/auth/guard";

export class ValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const uuidSchema = z.string().uuid("Identificador inválido.");

export async function extractUuidParam(
  params: Promise<{ id: string }>
): Promise<string> {
  const { id } = await params;
  return uuidSchema.parse(id);
}

export function handleRouteError(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof ValidationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof ZodError) {
    const first = err.errors[0]?.message ?? "Datos inválidos.";
    return NextResponse.json({ error: first, issues: err.errors }, { status: 400 });
  }
  const message =
    err instanceof Error ? err.message : "Error interno del servidor.";
  const isConstraintOrDomainErr =
    message.includes("No puedes eliminar") ||
    message.includes("no encontrado") ||
    message.includes("inválid") ||
    message.includes("supera");
  return NextResponse.json(
    { error: message },
    { status: isConstraintOrDomainErr ? 400 : 500 }
  );
}
