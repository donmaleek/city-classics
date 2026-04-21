import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getAdminCookieName,
  getAdminPassword,
  getAdminUsername,
} from "@/lib/server/admin-auth";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string; username?: string };
  const expectedPassword = getAdminPassword();
  const expectedUsername = getAdminUsername();

  if (!expectedPassword) {
    return NextResponse.json(
      { error: "Admin password is not configured on the server." },
      { status: 500 },
    );
  }

  const submittedUsername = (body.username ?? "").trim().toLowerCase();

  if (
    !body.password ||
    body.password !== expectedPassword ||
    submittedUsername !== expectedUsername
  ) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const token = createAdminSessionToken(submittedUsername);
  const cookieStore = await cookies();

  cookieStore.set(getAdminCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  return NextResponse.json({ success: true });
}
