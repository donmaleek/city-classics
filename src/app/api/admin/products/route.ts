import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminCookieName, readAdminSession } from "@/lib/server/admin-auth";
import { createProduct, listProducts } from "@/lib/products";
import { productSchema } from "@/lib/server/product-schema";

async function ensureAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;
  return readAdminSession(token);
}

export async function GET() {
  const session = await ensureAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await ensureAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product payload." }, { status: 400 });
  }

  try {
    const result = await createProduct(parsed.data, session.username);
    return NextResponse.json({ success: true, product: result.product, movement: result.movement });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create product.",
      },
      { status: 500 },
    );
  }
}
