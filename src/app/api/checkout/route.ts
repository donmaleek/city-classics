import { NextResponse } from "next/server";
import { checkoutPayloadSchema } from "@/lib/server/checkout-schema";
import { createOrderFromCheckout, setOrderStripeSession } from "@/lib/server/order-repository";
import { createStripeCheckoutSession, isStripeConfigured } from "@/lib/server/stripe-rest";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = checkoutPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout payload. Please verify your details." },
      { status: 400 },
    );
  }

  try {
    const order = await createOrderFromCheckout(parsed.data);

    if (parsed.data.paymentMethod === "CARD") {
      if (!isStripeConfigured()) {
        return NextResponse.json(
          {
            error:
              "Card payments are temporarily unavailable. Please use cash on delivery.",
          },
          { status: 503 },
        );
      }

      const session = await createStripeCheckoutSession({
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        total: order.total,
        customerEmail: parsed.data.customer.email,
      });

      await setOrderStripeSession(order.orderId, session.id);

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        checkoutUrl: session.url,
      });
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to process checkout at this time.",
      },
      { status: 500 },
    );
  }
}
