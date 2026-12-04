import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { hasDatabase } from "@/lib/env/server";

const handlers = hasDatabase ? toNextJsHandler(auth) : null;

export async function GET(request: Request) {
  if (!handlers) return Response.json({ error: "Auth is not configured. Set DATABASE_URL and BETTER_AUTH_SECRET." }, { status: 503 });
  return handlers.GET(request);
}

export async function POST(request: Request) {
  if (!handlers) return Response.json({ error: "Auth is not configured. Set DATABASE_URL and BETTER_AUTH_SECRET." }, { status: 503 });
  return handlers.POST(request);
}
