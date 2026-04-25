"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-context";
import { formatMoney } from "@/lib/format";

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD">("CARD");

  const shippingAmount = subtotal >= 200 ? 0 : 18;
  const total = subtotal + shippingAmount;

  const detailedItems = items.map((item) => ({
    ...item,
    lineTotal: item.unitPrice * item.quantity,
  }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (detailedItems.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const payload = {
      customer: {
        firstName: String(formData.get("firstName") ?? ""),
        lastName: String(formData.get("lastName") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
      },
      shippingAddress: {
        line1: String(formData.get("line1") ?? ""),
        line2: String(formData.get("line2") ?? ""),
        city: String(formData.get("city") ?? ""),
        state: String(formData.get("state") ?? ""),
        postalCode: String(formData.get("postalCode") ?? ""),
        country: String(formData.get("country") ?? ""),
      },
      paymentMethod,
      items: detailedItems.map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      })),
    };

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        orderNumber?: string;
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.orderNumber) {
        setMessage(data.error ?? "Checkout failed. Please try again.");
        return;
      }

      if (data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
        return;
      }

      clearCart();
      router.push("/checkout/success?order_id=cod");
    } catch {
      setMessage("Unable to place order right now. Please try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <div>
          <h1 className="font-serif text-4xl text-[var(--ink)]">Secure Checkout</h1>
          <p className="mt-2 text-[var(--muted)]">All payments processed securely via Paystack.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm text-[var(--muted)]">
            First Name
            <input required name="firstName" className="field" />
          </label>
          <label className="space-y-1 text-sm text-[var(--muted)]">
            Last Name
            <input required name="lastName" className="field" />
          </label>
          <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
            Email
            <input type="email" required name="email" className="field" />
          </label>
          <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
            Phone Number
            <input required name="phone" className="field" placeholder="+254 7XX XXX XXX" />
          </label>
        </div>

        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.1em] text-[var(--muted)]">Shipping Address</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
              Address
              <input required name="line1" className="field" placeholder="Street address, building name" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
              Apartment / Suite (optional)
              <input name="line2" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              City
              <input required name="city" className="field" defaultValue="Mombasa" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              County / Region
              <input required name="state" className="field" defaultValue="Mombasa County" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              Postal Code
              <input required name="postalCode" className="field" defaultValue="80100" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              Country
              <input required name="country" defaultValue="Kenya" className="field" />
            </label>
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.1em] text-[var(--muted)]">Payment Method</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("CARD")}
              className={`rounded-xl border px-4 py-4 text-left transition ${
                paymentMethod === "CARD"
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-[var(--line)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
                <p className="text-sm font-semibold text-[var(--ink)]">Pay with Paystack</p>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">Card, M-Pesa, and more via Paystack.</p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("COD")}
              className={`rounded-xl border px-4 py-4 text-left transition ${
                paymentMethod === "COD"
                  ? "border-[var(--ink)] bg-[var(--surface-alt)]"
                  : "border-[var(--line)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
                <p className="text-sm font-semibold text-[var(--ink)]">Cash on Delivery</p>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">Pay cash when your order arrives.</p>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending || detailedItems.length === 0}
          className="w-full rounded-full bg-[var(--ink)] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--surface)] disabled:opacity-50"
        >
          {pending
            ? "Processing..."
            : paymentMethod === "CARD"
            ? "Pay with Paystack"
            : "Place Order"}
        </button>

        {message ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>
        ) : null}
      </form>

      <aside className="h-fit space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-serif text-2xl text-[var(--ink)]">Order Summary</h2>
        <div className="space-y-3 text-sm">
          {detailedItems.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="flex justify-between gap-3">
              <span className="text-[var(--muted)]">
                {item.productName} ({item.size}) ×{item.quantity}
              </span>
              <span className="font-semibold text-[var(--ink)]">{formatMoney(item.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2 border-t border-[var(--line)] pt-3 text-sm">
          <div className="flex justify-between text-[var(--muted)]">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[var(--muted)]">
            <span>Delivery</span>
            <span>{shippingAmount === 0 ? "Free" : formatMoney(shippingAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-[var(--line)] pt-2 text-base font-semibold text-[var(--ink)]">
            <span>Total</span>
            <span>{formatMoney(total)}</span>
          </div>
        </div>
        <p className="text-xs text-[var(--muted)]">Free delivery on orders above $200.</p>
        <div className="rounded-lg bg-emerald-50 p-3">
          <p className="text-xs font-semibold text-emerald-800">Secured by Paystack</p>
          <p className="text-xs text-emerald-700">Your payment is encrypted and secure.</p>
        </div>
      </aside>
    </section>
  );
}
