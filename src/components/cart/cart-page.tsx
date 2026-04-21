"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney } from "@/lib/format";

export function CartPage() {
  const { items, subtotal, removeItem, updateQuantity } = useCart();
  const detailedItems = items.map((item) => ({
    ...item,
    lineTotal: item.unitPrice * item.quantity,
  }));

  if (detailedItems.length === 0) {
    return (
      <section className="mx-auto w-full max-w-5xl px-6 py-20 text-center">
        <h1 className="font-serif text-4xl text-[var(--ink)]">Your cart is empty</h1>
        <p className="mt-4 text-[var(--muted)]">Build your classic wardrobe starting with our curated essentials.</p>
        <Link
          href="/shop"
          className="mt-8 inline-block rounded-full bg-[var(--ink)] px-6 py-3 text-sm uppercase tracking-[0.12em] text-[var(--surface)]"
        >
          Browse Collection
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-4">
        <h1 className="font-serif text-4xl text-[var(--ink)]">Your Cart</h1>
        {detailedItems.map((item) => (
          <article
            key={`${item.productId}-${item.size}`}
            className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:grid-cols-[140px_1fr]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
              <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
            </div>
            <div className="flex flex-col justify-between gap-4">
              <div>
                <p className="font-serif text-2xl text-[var(--ink)]">{item.productName}</p>
                <p className="text-sm text-[var(--muted)]">Size {item.size}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">{formatMoney(item.unitPrice)} each</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-full border border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity({
                        productId: item.productId,
                        size: item.size,
                        quantity: item.quantity - 1,
                      })
                    }
                    className="px-3 py-1 text-lg text-[var(--ink)]"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-sm text-[var(--ink)]">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity({
                        productId: item.productId,
                        size: item.size,
                        quantity: item.quantity + 1,
                      })
                    }
                    className="px-3 py-1 text-lg text-[var(--ink)]"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem({ productId: item.productId, size: item.size })}
                  className="text-xs uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  Remove
                </button>

                <p className="ml-auto text-lg font-semibold text-[var(--ink)]">{formatMoney(item.lineTotal)}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-serif text-2xl text-[var(--ink)]">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm text-[var(--muted)]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-[var(--ink)]">{formatMoney(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span className="text-[var(--ink)]">Free</span>
          </div>
          <div className="flex justify-between border-t border-[var(--line)] pt-2 text-base">
            <span>Total</span>
            <span className="font-semibold text-[var(--ink)]">{formatMoney(subtotal)}</span>
          </div>
        </div>

        <Link
          href="/checkout"
          className="mt-6 block rounded-full bg-[var(--ink)] px-6 py-3 text-center text-sm font-semibold uppercase tracking-[0.12em] text-[var(--surface)]"
        >
          Proceed to Checkout
        </Link>
      </aside>
    </section>
  );
}
