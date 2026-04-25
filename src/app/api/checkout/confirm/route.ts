import { NextResponse } from "next/server";
import { getOrderById, setOrderAsPaidByReference } from "@/lib/server/order-repository";
import { verifyTransaction } from "@/lib/server/paystack";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");
  const orderId = searchParams.get("order_id");

  if (!reference || !orderId) {
    return NextResponse.json({ error: "Missing payment reference or order identifier." }, { status: 400 });
  }

  try {
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "PAID") {
      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        status: order.status,
      });
    }

    const transaction = await verifyTransaction(reference);

    if (transaction.status !== "success") {
      return NextResponse.json({
        success: false,
        orderNumber: order.orderNumber,
        status: order.status,
      });
    }

    const updatedOrder = await setOrderAsPaidByReference(orderId, reference);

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
