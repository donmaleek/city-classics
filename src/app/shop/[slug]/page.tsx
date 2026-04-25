import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { ReviewList } from "@/components/review-list";
import { getProductBySlug, getProductReviews } from "@/lib/products";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, reviews] = await Promise.all([
    getProductBySlug(slug),
    getProductReviews(slug).catch(() => []),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <nav className="mb-6 flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--ink)]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[var(--ink)]">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="capitalize hover:text-[var(--ink)]">{product.category}</Link>
        <span>/</span>
        <span className="text-[var(--ink)]">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_480px]">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--line)] bg-slate-50">
            <Image src={product.image} alt={product.name} fill className="object-cover" priority />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="relative aspect-square overflow-hidden rounded-lg border border-[var(--line)] bg-slate-50 opacity-60">
                <Image src={product.image} alt={`${product.name} view ${i}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_480px]">
        <section className="space-y-6">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="font-serif text-2xl text-[var(--ink)]">Product Description</h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">{product.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">Material</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">{product.material}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">Color</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">{product.color}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">Fit</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">{product.fit}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">Available Sizes</p>
                <p className="mt-1 font-semibold text-[var(--ink)]">{product.sizes.join(", ")}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="font-serif text-2xl text-[var(--ink)]">What&apos;s Included</h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--muted)]">
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {product.name} &mdash; 1 piece
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Care instructions card
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                City Classic Designs authenticity tag
              </li>
            </ul>
          </div>
        </section>

        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-bold text-emerald-800">Why Shop with Us?</p>
            <ul className="mt-3 space-y-2 text-sm text-emerald-700">
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Fast delivery in Mombasa & Kenya
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Secure payment via Paystack (M-Pesa, Card)
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                14-day returns on unworn items
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Genuine quality menswear
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div id="reviews" className="mt-12 scroll-mt-24">
        <ReviewList
          productId={product.id}
          initialReviews={reviews}
          avgRating={product.avgRating}
          reviewCount={product.reviewCount}
        />
      </div>
    </div>
  );
}
