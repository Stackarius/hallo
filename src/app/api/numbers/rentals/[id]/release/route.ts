import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { releaseRental } from "@/modules/numbers/activations";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to release this rental.", 401, "unauthorized");
  const { id } = await params;
  const rental = await releaseRental({ rentalId: id, userId: user.id });
  if (!rental) return apiError("Rental not found.", 404, "not_found");
  return NextResponse.json({ ok: true, status: rental.status });
}
