import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminCookieName } from "@/lib/server/admin-auth";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(getAdminCookieName());
  return NextResponse.json({ success: true });
}
