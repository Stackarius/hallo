import { NextResponse } from "next/server";
import { apiError, getApiUser } from "@/lib/api";
import { getPaymentProvider } from "@/modules/payments/registry";
import { SandboxPaymentProvider } from "@/modules/payments/sandbox";
import { fulfilNumberOrder, getOrderWithItems, markOrderPaid } from "@/modules/numbers/orders";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getApiUser();
  if (!user) return apiError("Sign in to pay for this order.", 401, "unauthorized");
  const { id } = await params;

  const provider = getPaymentProvider();
  if (!(provider instanceof SandboxPaymentProvider)) {
    return apiError("Sandbox payments are not enabled.", 403, "sandbox_disabled");
  }

  const data = await getOrderWithItems(id, user.id);
  if (!data) return apiError("Order not found.", 404, "not_found");
  if (data.order.paymentStatus === "paid") {
    const fulfilment = await fulfilNumberOrder(id);
    return NextResponse.json({ ok: true, alreadyPaid: true, orderId: id, fulfilment });
  }

  const reference = `sbx_${data.order.id}`;
  provider.capture(reference);
  const verification = await provider.verify(reference);
  if (verification.status !== "paid") {
    return apiError("Sandbox payment was not captured.", 402, "payment_not_captured");
  }

  await markOrderPaid({
    orderId: id,
    reference,
    amountMinor: data.order.totalMinor,
    currency: data.order.currency,
    method: "sandbox",
    raw: { sandbox: true },
  });

  const fulfilment = await fulfilNumberOrder(id);
  return NextResponse.json({ ok: true, orderId: id, fulfilment });
}
