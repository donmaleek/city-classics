import "server-only";

type StripeCheckoutSession = {
  id: string;
  url: string;
  payment_status: "paid" | "unpaid" | "no_payment_required";
};

const STRIPE_API_BASE = "https://api.stripe.com/v1";

function getStripeSecretKey() {
  return process.env.STRIPE_SECRET_KEY;
}

function buildAuthHeaders() {
  const key = getStripeSecretKey();

  if (!key) {
    throw new Error("Stripe secret key is not configured.");
  }

  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
}

export async function createStripeCheckoutSession(input: {
  orderId: string;
  orderNumber: string;
  total: number;
  customerEmail: string;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${input.orderId}`);
  body.set("cancel_url", `${siteUrl}/checkout?canceled=true`);
  body.set("customer_email", input.customerEmail);
  body.set("metadata[orderId]", input.orderId);
  body.set("metadata[orderNumber]", input.orderNumber);
  body.set("line_items[0][price_data][currency]", "usd");
  body.set("line_items[0][price_data][product_data][name]", `City Classic Designs Order ${input.orderNumber}`);
  body.set("line_items[0][price_data][unit_amount]", String(input.total * 100));
  body.set("line_items[0][quantity]", "1");

  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: buildAuthHeaders(),
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to create Stripe checkout session: ${text}`);
  }

  const session = (await response.json()) as StripeCheckoutSession;
  return session;
}

export async function retrieveStripeCheckoutSession(sessionId: string) {
  const response = await fetch(`${STRIPE_API_BASE}/checkout/sessions/${sessionId}`, {
    method: "GET",
    headers: {
      Authorization: buildAuthHeaders().Authorization,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to retrieve Stripe checkout session: ${text}`);
  }

  return (await response.json()) as StripeCheckoutSession & {
    metadata?: { orderId?: string; orderNumber?: string };
  };
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
