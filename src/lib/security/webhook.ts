import { createHmac, timingSafeEqual } from "node:crypto";

export function signWebhookPayload(payload: string, secret: string) {
  return `sha256=${createHmac("sha256", secret).update(payload).digest("hex")}`;
}

export function verifyWebhookSignature(input: {
  raw: string;
  header: string | null;
  secret: string | undefined;
}) {
  if (!input.secret) return false;
  if (!input.header) return false;
  const provided = input.header.replace(/^sha256=/, "").trim();
  const expected = createHmac("sha256", input.secret).update(input.raw).digest("hex");
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
