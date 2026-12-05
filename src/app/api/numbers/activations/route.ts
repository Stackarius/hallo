import { NextResponse } from "next/server";
import { apiError, clientKey, getApiUser, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/security/rate-limit";
import { getNumberOffer } from "@/modules/numbers/catalogue";
import { createNumberOrder } from "@/modules/numbers/orders";

export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to start an activation.", 401, "unauthorized");

  const limit = rateLimit(`activation:${user.id}:${clientKey(request)}`, { limit: 8, windowMs: 60_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many activation attempts. Try again shortly.", code: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const body = await readJson(request);
  const offerSlug = typeof body?.offerSlug === "string" ? body.offerSlug : "";
  const idempotencyKey = typeof body?.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
  if (!offerSlug || !idempotencyKey) {
    return apiError("offerSlug and idempotencyKey are required.", 400, "invalid_request");
  }

  const offer = await getNumberOffer(offerSlug);
  if (!offer) return apiError("That activation offer is no longer available.", 404, "offer_not_found");
  if (offer.mode !== "activation") return apiError("That offer is not an SMS activation.", 400, "wrong_mode");

  try {
    const result = await createNumberOrder({
      userId: user.id,
      email: user.email,
      name: user.name,
      offer,
      idempotencyKey,
    });
    return NextResponse.json({ ...result, offer }, { status: result.idempotent ? 200 : 201 });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Could not create activation order.", 409);
  }
}
