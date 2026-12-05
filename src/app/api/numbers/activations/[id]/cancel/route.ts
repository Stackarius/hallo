import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { cancelActivation } from "@/modules/numbers/activations";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to cancel this activation.", 401, "unauthorized");
  const { id } = await params;
  const activation = await cancelActivation({ activationId: id, userId: user.id });
  if (!activation) return apiError("Activation not found.", 404, "not_found");
  return NextResponse.json({ ok: true, status: activation.status });
}
