import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { getNumberCatalogue } from "@/modules/numbers/catalogue";
import { getPaymentMode } from "@/modules/payments";
import { syncUserNumbers } from "@/modules/numbers/activations";
import { NumberDashboard } from "@/components/numbers/number-dashboard";
import type { DashboardData } from "@/components/numbers/dashboard-types";

export const instant = false;

function iso(value: Date | null | undefined) {
  return value instanceof Date ? value.toISOString() : null;
}

export default async function MyNumbersPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/login");

  const [numbers, catalogue] = await Promise.all([
    syncUserNumbers(session.user.id),
    getNumberCatalogue(),
  ]);
  const paymentsMode = getPaymentMode();

  const initialData: DashboardData = {
    activations: numbers.activations.map((activation) => ({
      id: activation.id,
      serviceName: activation.serviceName,
      serviceKey: activation.serviceKey,
      countryCode: activation.countryCode,
      phoneNumber: activation.phoneNumber,
      status: activation.status,
      otpCode: activation.otpCode,
      expiresAt: iso(activation.expiresAt),
      createdAt: activation.createdAt.toISOString(),
      messages: activation.messages.map((message) => ({
        id: message.id,
        sender: message.sender,
        body: message.body,
        channel: message.channel,
        otpCode: message.otpCode,
        receivedAt: message.receivedAt.toISOString(),
      })),
    })),
    rentals: numbers.rentals.map((rental) => ({
      id: rental.id,
      countryCode: rental.countryCode ?? "",
      numberType: rental.numberType,
      phoneNumber: rental.phoneNumber,
      status: rental.status,
      capabilities: rental.capabilities,
      startsAt: iso(rental.startsAt),
      endsAt: iso(rental.endsAt),
      renewalCount: rental.renewalCount,
      offerSlug: typeof rental.metadata?.offerSlug === "string" ? rental.metadata.offerSlug : null,
      messages: rental.messages.map((message) => ({
        id: message.id,
        sender: message.sender,
        body: message.body,
        channel: message.channel,
        otpCode: message.otpCode,
        receivedAt: message.receivedAt.toISOString(),
      })),
    })),
  };

  return (
    <NumberDashboard
      initialData={initialData}
      sandbox={catalogue.mode === "sandbox"}
      paymentsMode={paymentsMode}
    />
  );
}
