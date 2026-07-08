import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiOk<T>(data: T) {
  return NextResponse.json({ data });
}

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Invalid request", issues: error.issues }, { status: 400 });
  }

  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
