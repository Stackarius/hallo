import "server-only";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export type ApiUser = {
  id: string;
  email: string;
  name?: string | null;
};

export async function getApiUser(): Promise<ApiUser | null> {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name };
}

export function apiError(message: string, status = 400, code?: string) {
  return NextResponse.json({ error: message, code }, { status });
}

export function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json();
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
