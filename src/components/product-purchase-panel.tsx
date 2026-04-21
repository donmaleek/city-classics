"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney } from "@/lib/format";
import { Product } from "@/lib/types";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;

  return (
    <div className="space-y-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</p>
        <h1 className="mt-2 font-serif text-3xl text-[var(--ink)]">{product.name}</h1>
        <p className="text-[var(--muted)]">{product.subtitle}</p>
        <p className="mt-4 text-2xl font-semibold text-[var(--ink)]">{formatMoney(product.price)}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {outOfStock ? "Out of stock" : `${product.stock} in stock`}
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm uppercase tracking-[0.1em] text-[var(--muted)]">Select size</p>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`rounded-full border px-3 py-1 text-sm transition ${
                  active
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)]"
                    : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)]"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            if (!selectedSize) {
              return;
            }

            if (outOfStock) {
              return;
            }

            addItem({
              productId: product.id,
              productName: product.name,
              productImage: product.image,
              unitPrice: product.price,
              size: selectedSize,
              quantity: 1,
            });
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1400);
          }}
          disabled={outOfStock}
          className="rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--surface)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {added ? "Added" : "Add to Cart"}
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => router.push("/checkout")}
          className="rounded-full border border-[var(--line)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--ink)] transition hover:border-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>

      <div className="space-y-2 text-sm text-[var(--muted)]">
        <p>{product.description}</p>
        <p>Material: {product.material}</p>
        <p>Color: {product.color}</p>
        <p>Fit: {product.fit}</p>
      </div>
    </div>
  );
}
