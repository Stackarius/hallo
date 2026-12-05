import { beforeEach, describe, expect, it } from "vitest";
import { ProviderError } from "@/modules/numbers/provider/errors";
import { SandboxNumberProvider } from "@/modules/numbers/provider/sandbox";

const START = Date.parse("2026-01-01T00:00:00.000Z");

function setup(otpDelayMs = 0) {
  let now = START;
  const provider = new SandboxNumberProvider({ now: () => now, otpDelayMs });
  return {
    provider,
    advance(ms: number) {
      now += ms;
    },
  };
}

describe("sandbox number provider", () => {
  let provider: SandboxNumberProvider;

  beforeEach(() => {
    provider = setup().provider;
  });

  it("exposes activation offers per service and country", async () => {
    const offers = await provider.getAvailableProducts({
      mode: "activation",
      serviceKey: "whatsapp",
      countryCode: "GB",
    });
    expect(offers).toHaveLength(1);
    expect(offers[0].slug).toBe("activation-whatsapp-gb");
    expect(offers[0].capabilities).toContain("sms_activation");
  });

  it("exposes rental offers with durations", async () => {
    const offers = await provider.getAvailableProducts({ mode: "rental", countryCode: "US" });
    expect(offers.map((offer) => offer.rentalDays).sort((a, b) => (a ?? 0) - (b ?? 0))).toEqual([
      7, 30,
    ]);
  });

  it("creates an activation and is idempotent by key", async () => {
    const input = {
      serviceKey: "whatsapp",
      countryCode: "GB",
      externalOfferId: "sbx_act_whatsapp_gb",
      idempotencyKey: "idem-1",
    };
    const first = await provider.createActivation(input);
    const second = await provider.createActivation(input);

    expect(first.status).toBe("active");
    expect(first.phoneNumber).toMatch(/^\+44 555 \d{4}$/);
    expect(second.id).toBe(first.id);
    expect(second.phoneNumber).toBe(first.phoneNumber);
  });

  it("rejects an unavailable activation offer", async () => {
    await expect(
      provider.createActivation({
        serviceKey: "whatsapp",
        countryCode: "DE",
        externalOfferId: "sbx_act_whatsapp_de",
        idempotencyKey: "idem-bad",
      }),
    ).rejects.toBeInstanceOf(ProviderError);
  });

  it("returns a code only after the sandbox delay", async () => {
    const clock = setup(5_000);
    const activation = await clock.provider.createActivation({
      serviceKey: "telegram",
      countryCode: "US",
      externalOfferId: "sbx_act_telegram_us",
      idempotencyKey: "idem-delay",
    });

    expect(await clock.provider.getMessages(activation.id)).toHaveLength(0);
    clock.advance(5_001);
    const messages = await clock.provider.getMessages(activation.id);
    expect(messages).toHaveLength(1);
    expect(messages[0].otpCode).toMatch(/^\d{6}$/);
  });

  it("expires activations after their window", async () => {
    const clock = setup();
    const activation = await clock.provider.createActivation({
      serviceKey: "whatsapp",
      countryCode: "GB",
      externalOfferId: "sbx_act_whatsapp_gb",
      idempotencyKey: "idem-expire",
    });

    clock.advance(20 * 60_000 + 1);
    const status = await clock.provider.getActivationStatus(activation.id);
    expect(status.status).toBe("expired");
    expect(await clock.provider.getMessages(activation.id)).toHaveLength(0);
  });

  it("cancels an activation", async () => {
    const activation = await provider.createActivation({
      serviceKey: "whatsapp",
      countryCode: "GB",
      externalOfferId: "sbx_act_whatsapp_gb",
      idempotencyKey: "idem-cancel",
    });

    await provider.cancelActivation(activation.id);
    expect((await provider.getActivationStatus(activation.id)).status).toBe("cancelled");
  });

  it("rents, renews, and releases a number", async () => {
    const clock = setup();
    const rental = await clock.provider.rentNumber({
      countryCode: "US",
      externalOfferId: "sbx_rent_us_7d",
      durationDays: 7,
      idempotencyKey: "rent-1",
    });

    expect(rental.status).toBe("active");
    expect(rental.capabilities).toContain("incoming_voice");

    const renewed = await clock.provider.renewRental(rental.id, 7);
    expect(new Date(renewed.endsAt).getTime()).toBeGreaterThan(new Date(rental.endsAt).getTime());

    await clock.provider.releaseNumber(rental.id);
    expect((await clock.provider.getRentalStatus(rental.id)).status).toBe("cancelled");
    await expect(clock.provider.renewRental(rental.id, 7)).rejects.toBeInstanceOf(ProviderError);
  });

  it("is idempotent when renting with the same key", async () => {
    const input = {
      countryCode: "GB",
      externalOfferId: "sbx_rent_gb_30d",
      durationDays: 30,
      idempotencyKey: "rent-dup",
    };
    const first = await provider.rentNumber(input);
    const second = await provider.rentNumber(input);
    expect(second.id).toBe(first.id);
  });
});
