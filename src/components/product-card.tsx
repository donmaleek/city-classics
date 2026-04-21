import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <Link href={`/shop/${product.slug}`}>
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      <div className="space-y-3 p-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</p>
          <Link href={`/shop/${product.slug}`} className="mt-2 block text-lg text-[var(--ink)]">
            {product.name}
          </Link>
          <p className="text-sm text-[var(--muted)]">{product.subtitle}</p>
          {product.stock <= 0 ? (
            <p className="mt-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-red-700">
              Out of stock
            </p>
          ) : product.stock <= 5 ? (
            <p className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800">
              Low stock
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <p className="font-semibold text-[var(--ink)]">{formatMoney(product.price)}</p>
          {product.compareAtPrice ? (
            <p className="text-[var(--muted)] line-through">
              {formatMoney(product.compareAtPrice)}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
