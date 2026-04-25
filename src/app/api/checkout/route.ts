import { NextResponse } from "next/server";
import { checkoutPayloadSchema } from "@/lib/server/checkout-schema";
import { createOrderFromCheckout, setOrderPaystackReference } from "@/lib/server/order-repository";
import { initializeTransaction, isPaystackConfigured } from "@/lib/server/paystack";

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
      if (!isPaystackConfigured()) {
        return NextResponse.json(
          { error: "Card payments are temporarily unavailable. Please use cash on delivery." },
          { status: 503 },
        );
      }

      const transaction = await initializeTransaction({
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        amount: order.total,
        email: parsed.data.customer.email,
      });

      await setOrderPaystackReference(order.orderId, transaction.reference);

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        checkoutUrl: transaction.authorization_url,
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
