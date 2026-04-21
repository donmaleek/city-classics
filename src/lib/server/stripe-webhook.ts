import "server-only";

import crypto from "node:crypto";

export function verifyStripeWebhookSignature(params: {
  payload: string;
  signatureHeader: string | null;
  secret: string | undefined;
  toleranceSeconds?: number;
}) {
  const { payload, signatureHeader, secret, toleranceSeconds = 300 } = params;

  if (!signatureHeader || !secret) {
    return false;
  }

  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, item) => {
    const [key, value] = item.split("=");
    if (key && value) {
      acc[key] = value;
    }
    return acc;
  }, {});

  const timestamp = Number(parts.t);
  const expectedSignature = parts.v1;

  if (!timestamp || !expectedSignature) {
    return false;
  }

  const signedPayload = `${timestamp}.${payload}`;
  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedSignature, "hex");
  const computedBuffer = Buffer.from(computedSignature, "hex");

  if (expectedBuffer.length === 0 || expectedBuffer.length !== computedBuffer.length) {
    return false;
  }

  const safeComparison = crypto.timingSafeEqual(expectedBuffer, computedBuffer);

  const ageSeconds = Math.floor(Date.now() / 1000) - timestamp;

  return safeComparison && ageSeconds <= toleranceSeconds;
}
