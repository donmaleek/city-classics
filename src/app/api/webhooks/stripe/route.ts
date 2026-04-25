import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Legacy Stripe webhook endpoint — kept for backwards compatibility.
// Payments now go through Paystack. This endpoint is a no-op.
export async function POST() {
  return NextResponse.json({ received: true });
}
