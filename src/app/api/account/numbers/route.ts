import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { syncUserNumbers } from "@/modules/numbers/activations";

export async function GET() {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to view your numbers.", 401, "unauthorized");
  const data = await syncUserNumbers(user.id);
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
