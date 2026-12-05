import { afterEach, describe, expect, it } from "vitest";
import { signWebhookPayload, verifyWebhookSignature } from "@/lib/security/webhook";
import { rateLimit, resetRateLimits } from "@/lib/security/rate-limit";

describe("webhook signatures", () => {
  const secret = "test-secret";
  const raw = JSON.stringify({ id: "event-1", type: "sms.received" });

  it("verifies a valid signature", () => {
    const header = signWebhookPayload(raw, secret);
    expect(verifyWebhookSignature({ raw, header, secret })).toBe(true);
    expect(verifyWebhookSignature({ raw, header: header.replace("sha256=", ""), secret })).toBe(
      true,
    );
  });

  it("rejects tampering or missing secrets", () => {
    const header = signWebhookPayload(raw, secret);
    expect(verifyWebhookSignature({ raw: `${raw} `, header, secret })).toBe(false);
    expect(verifyWebhookSignature({ raw, header, secret: "other" })).toBe(false);
    expect(verifyWebhookSignature({ raw, header: null, secret })).toBe(false);
    expect(verifyWebhookSignature({ raw, header, secret: undefined })).toBe(false);
  });
});

describe("rate limiting", () => {
  afterEach(() => resetRateLimits());

  it("allows up to the limit then blocks", () => {
    const now = 1_000;
    expect(rateLimit("user-1", { limit: 2, windowMs: 60_000, now }).ok).toBe(true);
    expect(rateLimit("user-1", { limit: 2, windowMs: 60_000, now }).ok).toBe(true);
    const blocked = rateLimit("user-1", { limit: 2, windowMs: 60_000, now: now + 1_000 });
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after the window and ignores other keys", () => {
    const now = 1_000;
    expect(rateLimit("user-2", { limit: 1, windowMs: 1_000, now }).ok).toBe(true);
    expect(rateLimit("user-2", { limit: 1, windowMs: 1_000, now: now + 1_001 }).ok).toBe(true);
    expect(rateLimit("user-3", { limit: 1, windowMs: 1_000, now }).ok).toBe(true);
  });
});
