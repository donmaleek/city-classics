import Image from "next/image";
import Link from "next/link";
import { formatMoney, formatRating } from "@/lib/format";
import { Product } from "@/lib/types";
import { StarRating } from "@/components/star-rating";

export function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:shadow-md">
      <Link href={`/shop/${product.slug}`} className="relative block">
        <div className="relative aspect-[4/5] overflow-hidden bg-slate-50">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
          {discount ? (
            <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
              -{discount}%
            </span>
          ) : null}
          {product.featured ? (
            <span className="absolute right-3 top-3 rounded-full bg-[var(--market-accent)] px-2.5 py-1 text-[11px] font-bold text-slate-900">
              Best Seller
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col space-y-2 p-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</p>
        <Link href={`/shop/${product.slug}`} className="block text-base font-semibold leading-snug text-[var(--ink)] hover:text-[var(--accent)]">
          {product.name}
        </Link>
        <p className="text-sm text-[var(--muted)] line-clamp-1">{product.subtitle}</p>

        {product.reviewCount > 0 ? (
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.avgRating} size="sm" />
            <span className="text-xs text-[var(--muted)]">
              {formatRating(product.avgRating)} ({product.reviewCount})
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <StarRating rating={0} size="sm" />
            <span className="text-xs text-[var(--muted)]">No reviews yet</span>
          </div>
        )}

        {product.soldCount > 0 ? (
          <p className="text-xs text-emerald-700 font-medium">{product.soldCount}+ sold</p>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          <p className="text-lg font-bold text-[var(--ink)]">{formatMoney(product.price)}</p>
          {product.compareAtPrice ? (
            <p className="text-sm text-[var(--muted)] line-through">{formatMoney(product.compareAtPrice)}</p>
          ) : null}
        </div>

        <div className="mt-auto pt-1">
          {product.stock <= 0 ? (
            <p className="inline-block rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-red-700">
              Out of stock
            </p>
          ) : product.stock <= 5 ? (
            <p className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-800">
              Only {product.stock} left!
            </p>
          ) : (
            <p className="inline-block rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-800">
              In Stock
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
