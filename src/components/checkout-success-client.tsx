"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Props = {
  reference?: string;
  orderId?: string;
};

export function CheckoutSuccessClient({ reference, orderId }: Props) {
  const [message, setMessage] = useState("Confirming your payment...");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    async function confirmPayment() {
      if (!reference || !orderId) {
        setMessage("Missing payment details. Please contact support if you were charged.");
        setSuccess(false);
        return;
      }

      try {
        const response = await fetch(
          `/api/checkout/confirm?reference=${encodeURIComponent(reference)}&order_id=${encodeURIComponent(orderId)}`,
          { method: "GET" },
        );
        const data = (await response.json()) as {
          success?: boolean;
          orderNumber?: string;
          error?: string;
        };

        if (!response.ok) {
          setMessage(data.error ?? "Unable to confirm payment.");
          setSuccess(false);
          return;
        }

        if (data.orderNumber) setOrderNumber(data.orderNumber);

        if (data.success) {
          setMessage("Payment confirmed! Your order is now being processed.");
          setSuccess(true);
        } else {
          setMessage("Payment is still pending. We will email you confirmation shortly.");
          setSuccess(false);
        }
      } catch {
        setMessage("We could not verify your payment automatically. Contact support if needed.");
        setSuccess(false);
      }
    }

    void confirmPayment();
  }, [reference, orderId]);

  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
        {success === true ? (
          <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10 text-emerald-600" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : success === false ? (
          <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10 text-amber-500" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        ) : (
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-600" />
        )}
      </div>

      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Order Confirmation</p>
      <h1 className="mt-3 font-serif text-5xl text-[var(--ink)]">Thank you for your order</h1>
      <p className="mt-5 max-w-xl text-[var(--muted)]">{message}</p>

      {orderNumber ? (
        <p className="mt-4 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)]">
          Order #{orderNumber}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <Link
          href="/shop"
          className="rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white"
        >
          Continue Shopping
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[var(--line)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--ink)]"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
