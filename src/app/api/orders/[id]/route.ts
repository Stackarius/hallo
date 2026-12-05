import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { getOrderWithItems } from "@/modules/numbers/orders";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to view this order.", 401, "unauthorized");
  const { id } = await params;
  const data = await getOrderWithItems(id, user.id);
  if (!data) return apiError("Order not found.", 404, "not_found");
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
