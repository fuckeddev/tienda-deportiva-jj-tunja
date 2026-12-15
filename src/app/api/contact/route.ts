import { NextRequest, NextResponse } from "next/server";
import { createContactMessage } from "@/server/services/catalogService";
import { contactMessageSchema } from "@/server/validators/schemas";
import { handleRouteError } from "@/server/http";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactMessageSchema.parse(body);
    const created = await createContactMessage(parsed);
    return NextResponse.json({ message: created }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
