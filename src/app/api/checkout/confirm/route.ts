import { NextResponse } from "next/server";
import { getOrderById, setOrderAsPaidBySession } from "@/lib/server/order-repository";
import { retrieveStripeCheckoutSession } from "@/lib/server/stripe-rest";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");

  if (!sessionId || !orderId) {
    return NextResponse.json({ error: "Missing session or order identifier." }, { status: 400 });
  }

  try {
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const session = await retrieveStripeCheckoutSession(sessionId);
    if (session.payment_status !== "paid") {
      return NextResponse.json(
        {
          success: false,
          orderNumber: order.orderNumber,
          status: order.status,
        },
        { status: 200 },
      );
    }

    const updatedOrder = await setOrderAsPaidBySession(orderId, sessionId);

    return NextResponse.json({
      success: true,
      orderNumber: updatedOrder.orderNumber,
      status: updatedOrder.status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to confirm payment at this time.",
      },
      { status: 500 },
    );
  }
}
