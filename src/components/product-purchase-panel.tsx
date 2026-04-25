"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney, formatRating } from "@/lib/format";
import { Product } from "@/lib/types";
import { StarRating } from "@/components/star-rating";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;

  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  function handleAddToCart() {
    if (!selectedSize || outOfStock) return;
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        unitPrice: product.price,
        size: selectedSize,
        quantity: 1,
      });
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    if (!selectedSize || outOfStock) return;
    addItem({
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      unitPrice: product.price,
      size: selectedSize,
      quantity,
    });
    router.push("/checkout");
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</p>
        <h1 className="mt-1 font-serif text-3xl leading-snug text-[var(--ink)]">{product.name}</h1>
        <p className="mt-1 text-[var(--muted)]">{product.subtitle}</p>

        {product.reviewCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StarRating rating={product.avgRating} size="md" />
            <span className="font-semibold text-[var(--ink)]">{formatRating(product.avgRating)}</span>
            <a href="#reviews" className="text-sm text-[var(--accent)] underline">
              {product.reviewCount} {product.reviewCount === 1 ? "rating" : "ratings"}
            </a>
            {product.soldCount > 0 ? (
              <>
                <span className="text-[var(--line)]">|</span>
                <span className="text-sm text-emerald-700 font-medium">{product.soldCount}+ sold</span>
              </>
            ) : null}
          </div>
        ) : product.soldCount > 0 ? (
          <p className="mt-2 text-sm text-emerald-700 font-medium">{product.soldCount}+ sold</p>
        ) : null}
      </div>

      <div className="border-t border-[var(--line)] pt-4">
        <div className="flex flex-wrap items-end gap-3">
          <span className="text-3xl font-bold text-[var(--ink)]">{formatMoney(product.price)}</span>
          {product.compareAtPrice ? (
            <>
              <span className="text-lg text-[var(--muted)] line-through">{formatMoney(product.compareAtPrice)}</span>
              {discount ? (
                <span className="rounded-full bg-red-100 px-2.5 py-1 text-sm font-bold text-red-700">
                  Save {discount}%
                </span>
              ) : null}
            </>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-[var(--muted)]">Inclusive of all charges</p>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--line)] p-4">
        <div className="flex items-center gap-2">
          {outOfStock ? (
            <span className="text-sm font-semibold text-red-600">Out of Stock</span>
          ) : product.stock <= 5 ? (
            <span className="text-sm font-semibold text-amber-600">
              Only {product.stock} left in stock — order soon!
            </span>
          ) : (
            <span className="text-sm font-semibold text-emerald-700">In Stock</span>
          )}
        </div>
        <p className="text-xs text-[var(--muted)]">
          Free delivery on orders above $200. Standard delivery $18.
        </p>
        <p className="text-xs text-[var(--muted)]">Ships from Mombasa within 48 hours.</p>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">Select Size</p>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-[48px] rounded-md border px-3 py-2 text-sm font-semibold transition ${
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

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border border-[var(--line)]">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            −
          </button>
          <span className="min-w-[2.5rem] text-center text-sm font-semibold text-[var(--ink)]">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="px-3 py-2 text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            +
          </button>
        </div>
        <span className="text-xs text-[var(--muted)]">{product.stock} available</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className="rounded-full bg-[var(--market-accent)] px-5 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-slate-900 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {added ? "Added to Cart!" : "Add to Cart"}
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleBuyNow}
          className="rounded-full bg-[var(--ink)] px-5 py-3.5 text-sm font-bold uppercase tracking-[0.08em] text-[var(--surface)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>

      <div className="space-y-1.5 border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <span className="font-semibold text-[var(--ink)]">Color: </span>{product.color}
          </div>
          <div>
            <span className="font-semibold text-[var(--ink)]">Material: </span>{product.material}
          </div>
          <div>
            <span className="font-semibold text-[var(--ink)]">Fit: </span>{product.fit}
          </div>
          <div>
            <span className="font-semibold text-[var(--ink)]">Category: </span>{product.category}
          </div>
        </div>
      </div>
    </div>
  );
}
