import { NextResponse } from "next/server";
import { apiError, getApiUser, readJson } from "@/lib/api";
import { getPaymentProvider } from "@/modules/payments/registry";
import { fulfilNumberOrder, getOrderWithItems, markOrderPaid } from "@/modules/numbers/orders";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to verify this payment.", 401, "unauthorized");
  const { id } = await params;

  const body = await readJson(request);
  const reference = typeof body?.reference === "string" ? body.reference.trim() : "";
  if (!reference) return apiError("reference is required.", 400, "invalid_request");

  const data = await getOrderWithItems(id, user.id);
  if (!data) return apiError("Order not found.", 404, "not_found");

  const expectedReference = data.payment?.providerReference ?? `sbx_${data.order.id}`;
  if (reference !== expectedReference) {
    return apiError("Payment reference does not belong to this order.", 400, "reference_mismatch");
  }

  const provider = getPaymentProvider();
  const verification = await provider.verify(reference);

  if (verification.status !== "paid") {
    return NextResponse.json({ ok: false, status: verification.status });
  }

  await markOrderPaid({
    orderId: id,
    reference,
    amountMinor: verification.amountMinor ?? data.order.totalMinor,
    currency: verification.currency ?? data.order.currency,
    raw: verification.raw,
  });

  const fulfilment = await fulfilNumberOrder(id);
  return NextResponse.json({ ok: true, status: "paid", fulfilment });
}
