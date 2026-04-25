import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const featuredProducts = (await getFeaturedProducts()).slice(0, 6);

  return (
    <>
      <section className="hero-shell">
        <div className="hero-aura hero-aura-left" />
        <div className="hero-aura hero-aura-right" />

        <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1.25fr_0.75fr] lg:py-16">
          <div className="animate-rise space-y-7">
            <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700 shadow-sm">
              Men Classic Essentials · Mombasa, Kenya
            </p>
            <h1 className="max-w-3xl font-serif text-4xl leading-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
              Premium Classic Menswear, Delivered to You
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Discover tailored suits, refined shirts, weather-ready coats, and polished footwear.
              Pay securely via M-Pesa or card — powered by Paystack.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="rounded-md bg-[var(--market-accent)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-slate-900 transition hover:brightness-95"
              >
                Start Shopping
              </Link>
              <Link
                href="/shop?category=suits"
                className="rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition hover:border-slate-400"
              >
                Top Suit Deals
              </Link>
            </div>
          </div>

          <div className="animate-rise-delay rounded-2xl border border-[var(--line)] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
              Today Highlights
            </p>
            <div className="mt-4 space-y-3 text-sm text-[var(--ink)]">
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="font-semibold">Save up to 22% on formal suits</p>
                <p className="text-xs text-[var(--muted)]">Limited weekend drop</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="font-semibold">Free delivery over $200</p>
                <p className="text-xs text-[var(--muted)]">Applies automatically at checkout</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3">
                <p className="font-semibold">Pay via M-Pesa or Card</p>
                <p className="text-xs text-[var(--muted)]">Secure payments via Paystack</p>
              </div>
              <div className="rounded-lg bg-slate-100 p-3">
                <p className="font-semibold">Best seller: Savile Midnight Suit</p>
                <p className="text-xs text-[var(--muted)]">Back in all key sizes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-10">
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--line)] bg-white p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Fast Dispatch</p>
            <p className="mt-2 text-sm text-[var(--ink)]">Most orders ship within 48 hours from Mombasa.</p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Secure Checkout</p>
            <p className="mt-2 text-sm text-[var(--ink)]">Pay via M-Pesa, Visa, Mastercard via Paystack.</p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Easy Returns</p>
            <p className="mt-2 text-sm text-[var(--ink)]">14-day returns on unworn items.</p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Genuine Quality</p>
            <p className="mt-2 text-sm text-[var(--ink)]">Curated classic menswear for everyday wear.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Recommended</p>
            <h2 className="mt-2 font-serif text-4xl text-[var(--ink)]">Best Selling Right Now</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
            See full catalog →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 pb-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { cat: "suits", label: "Suits", desc: "Tailored cuts for every occasion" },
            { cat: "shirts", label: "Shirts", desc: "Classic patterns, premium cotton" },
            { cat: "outerwear", label: "Outerwear", desc: "Elegant coats for the season" },
            { cat: "footwear", label: "Footwear", desc: "Polished shoes & boots" },
          ].map(({ cat, label, desc }) => (
            <Link
              key={cat}
              href={`/shop?category=${cat}`}
              className="group rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:border-[var(--ink)] hover:shadow-md"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Shop</p>
              <p className="mt-2 font-serif text-2xl text-[var(--ink)]">{label}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{desc}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)] group-hover:underline">
                Browse {label} →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
