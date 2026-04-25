import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { z } from "zod";

const reviewSchema = z.object({
  productId: z.string().min(1),
  reviewerName: z.string().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  body: z.string().min(10).max(2000),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  try {
    const reviews = await prisma.productReview.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
    });

    const serialized = reviews.map((r) => ({
      id: r.id,
      productId: r.productId,
      reviewerName: r.reviewerName,
      rating: r.rating,
      title: r.title,
      body: r.body,
      verified: r.verified,
      createdAt: r.createdAt.toISOString(),
    }));

    return NextResponse.json({ reviews: serialized });
  } catch {
    return NextResponse.json({ error: "Unable to fetch reviews." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review data. Please check all fields." },
        { status: 400 },
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const review = await prisma.productReview.create({
      data: {
        productId: parsed.data.productId,
        reviewerName: parsed.data.reviewerName,
        rating: parsed.data.rating,
        title: parsed.data.title,
        body: parsed.data.body,
      },
    });

    return NextResponse.json({
      review: {
        id: review.id,
        productId: review.productId,
        reviewerName: review.reviewerName,
        rating: review.rating,
        title: review.title,
        body: review.body,
        verified: review.verified,
        createdAt: review.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to submit review." }, { status: 500 });
  }
}
