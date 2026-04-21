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
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD">("COD");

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
        window.location.href = data.checkoutUrl;
        return;
      }

      clearCart();
      setMessage(`Order ${data.orderNumber} confirmed. A receipt has been sent to your email.`);
      event.currentTarget.reset();
      router.push("/checkout?success=true");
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
          <h1 className="font-serif text-4xl text-[var(--ink)]">Checkout</h1>
          <p className="mt-2 text-[var(--muted)]">Secure checkout with encrypted order submission.</p>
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
            Phone
            <input required name="phone" className="field" />
          </label>
        </div>

        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.1em] text-[var(--muted)]">Shipping Address</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
              Address line 1
              <input required name="line1" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)] sm:col-span-2">
              Address line 2 (optional)
              <input name="line2" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              City
              <input required name="city" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              State
              <input required name="state" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              Postal Code
              <input required name="postalCode" className="field" />
            </label>
            <label className="space-y-1 text-sm text-[var(--muted)]">
              Country
              <input required name="country" defaultValue="United States" className="field" />
            </label>
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm uppercase tracking-[0.1em] text-[var(--muted)]">Payment Method</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("COD")}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                paymentMethod === "COD"
                  ? "border-[var(--ink)] bg-[var(--surface-alt)]"
                  : "border-[var(--line)]"
              }`}
            >
              <p className="text-sm font-semibold text-[var(--ink)]">Cash on Delivery</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Pay when your order arrives.</p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("CARD")}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                paymentMethod === "CARD"
                  ? "border-[var(--ink)] bg-[var(--surface-alt)]"
                  : "border-[var(--line)]"
              }`}
            >
              <p className="text-sm font-semibold text-[var(--ink)]">Card Payment (Stripe)</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Secure hosted checkout by Stripe.</p>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending || detailedItems.length === 0}
          className="rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--surface)] disabled:opacity-50"
        >
          {pending ? "Placing Order..." : "Place Order"}
        </button>

        {message ? <p className="rounded-lg bg-[var(--surface-alt)] p-3 text-sm text-[var(--ink)]">{message}</p> : null}
      </form>

      <aside className="h-fit rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-serif text-2xl text-[var(--ink)]">Summary</h2>
        <div className="mt-4 space-y-3 text-sm">
          {detailedItems.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="flex justify-between gap-3 text-[var(--muted)]">
              <span>
                {item.productName} x{item.quantity}
              </span>
              <span className="text-[var(--ink)]">{formatMoney(item.lineTotal)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-[var(--line)] pt-3 text-base">
            <span className="text-[var(--muted)]">Total</span>
            <span className="font-semibold text-[var(--ink)]">{formatMoney(subtotal)}</span>
          </div>
        </div>
      </aside>
    </section>
  );
}
