import { NextResponse } from "next/server";
import { apiError, clientKey, getApiUser, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/security/rate-limit";
import { getNumberOffer } from "@/modules/numbers/catalogue";
import { createRentalRenewalOrder } from "@/modules/numbers/orders";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to renew this rental.", 401, "unauthorized");
  const { id } = await params;

  const limit = rateLimit(`renew:${user.id}:${clientKey(request)}`, { limit: 6, windowMs: 60_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many renewal attempts. Try again shortly.", code: "rate_limited" },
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
  if (!offer || offer.mode !== "rental") {
    return apiError("That renewal offer is not available.", 404, "offer_not_found");
  }

  try {
    const result = await createRentalRenewalOrder({
      rentalId: id,
      userId: user.id,
      email: user.email,
      name: user.name,
      durationDays: offer.rentalDays ?? 30,
      offer,
      idempotencyKey,
    });
    if (!result) return apiError("Rental not found.", 404, "not_found");
    return NextResponse.json({ ...result, offer }, { status: result.idempotent ? 200 : 201 });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Could not create renewal order.", 409);
  }
}
