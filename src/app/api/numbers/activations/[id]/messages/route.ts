import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { syncActivation } from "@/modules/numbers/activations";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to view these messages.", 401, "unauthorized");
  const { id } = await params;
  const activation = await syncActivation({ activationId: id, userId: user.id });
  if (!activation) return apiError("Activation not found.", 404, "not_found");
  return NextResponse.json(
    {
      status: activation.status,
      otpCode: activation.otpCode,
      expiresAt: activation.expiresAt,
      messages: activation.messages,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
