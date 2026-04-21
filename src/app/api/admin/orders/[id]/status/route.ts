import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminCookieName, verifyAdminSessionToken } from "@/lib/server/admin-auth";
import { ORDER_STATUSES, updateOrderStatus } from "@/lib/server/order-repository";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  if (!verifyAdminSessionToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: string };

  if (!body.status || !ORDER_STATUSES.includes(body.status as (typeof ORDER_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  try {
    const order = await updateOrderStatus(id, body.status as (typeof ORDER_STATUSES)[number]);
    return NextResponse.json({ success: true, order });
  } catch {
    return NextResponse.json({ error: "Unable to update order." }, { status: 500 });
  }
}
