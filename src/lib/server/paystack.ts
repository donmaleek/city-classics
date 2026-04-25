import "server-only";

const PAYSTACK_API_BASE = "https://api.paystack.co";

function getSecretKey() {
  return process.env.PAYSTACK_SECRET_KEY;
}

function buildHeaders() {
  const key = getSecretKey();
  if (!key) throw new Error("Paystack secret key not configured.");
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

export function isPaystackConfigured() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

export async function initializeTransaction(input: {
  orderId: string;
  orderNumber: string;
  amount: number;
  email: string;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3004";
  const reference = `CC-${input.orderNumber}-${Date.now()}`;

  const body = {
    email: input.email,
    amount: input.amount * 100,
    currency: "USD",
    reference,
    callback_url: `${siteUrl}/checkout/success?reference=${reference}&order_id=${input.orderId}`,
    metadata: {
      orderId: input.orderId,
      orderNumber: input.orderNumber,
    },
  };

  const response = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to initialize Paystack transaction: ${text}`);
  }

  const data = (await response.json()) as {
    data: { authorization_url: string; access_code: string; reference: string };
  };

  return {
    authorization_url: data.data.authorization_url,
    access_code: data.data.access_code,
    reference: data.data.reference,
  };
}

export async function verifyTransaction(reference: string) {
  const response = await fetch(
    `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: buildHeaders(),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to verify Paystack transaction: ${text}`);
  }

  const data = (await response.json()) as {
    data: {
      status: string;
      amount: number;
      reference: string;
      metadata?: { orderId?: string; orderNumber?: string };
    };
  };

  return {
    status: data.data.status,
    amount: data.data.amount,
    reference: data.data.reference,
    metadata: data.data.metadata,
  };
}
