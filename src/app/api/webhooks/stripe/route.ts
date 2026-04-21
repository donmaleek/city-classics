import { NextResponse } from "next/server";
import { markOrderPaymentCaptured } from "@/lib/server/order-repository";
import { verifyStripeWebhookSignature } from "@/lib/server/stripe-webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!verifyStripeWebhookSignature({ payload, signatureHeader: signature, secret })) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const event = JSON.parse(payload) as {
    type?: string;
    data?: {
      object?: {
        id?: string;
        payment_status?: string;
        metadata?: { orderId?: string; orderNumber?: string };
        payment_intent?: string;
      };
    };
  };

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded"
  ) {
    return NextResponse.json({ received: true });
  }

  const session = event.data?.object;
  const orderId = session?.metadata?.orderId;

  if (!orderId || session?.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  await markOrderPaymentCaptured({
    orderId,
    stripeSessionId: session.id,
    stripePaymentIntentId: session.payment_intent,
  });

  return NextResponse.json({ received: true });
}
