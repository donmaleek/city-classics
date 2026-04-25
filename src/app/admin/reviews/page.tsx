import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminToolbar } from "@/components/admin-toolbar";
import { AdminReviewManager } from "@/components/admin-review-manager";
import { getAdminCookieName, verifyAdminSessionToken } from "@/lib/server/admin-auth";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  if (!verifyAdminSessionToken(token)) {
    redirect("/admin/login");
  }

  const reviews = await prisma.productReview.findMany({
    include: { product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });

  const serialized = reviews.map((r) => ({
    id: r.id,
    productId: r.productId,
    productName: r.product.name,
    productSlug: r.product.slug,
    reviewerName: r.reviewerName,
    rating: r.rating,
    title: r.title,
    body: r.body,
    verified: r.verified,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-6 py-12">
      <AdminToolbar />
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Admin</p>
        <h1 className="mt-2 font-serif text-5xl text-[var(--ink)]">Reviews Manager</h1>
        <p className="mt-2 text-[var(--muted)]">Moderate customer reviews, verify purchases, and remove spam.</p>
      </header>
      <AdminReviewManager initialReviews={serialized} />
    </section>
  );
}
