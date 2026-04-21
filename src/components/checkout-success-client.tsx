"use client";

import { useEffect, useState } from "react";

type Props = {
  sessionId?: string;
  orderId?: string;
};

export function CheckoutSuccessClient({ sessionId, orderId }: Props) {
  const [message, setMessage] = useState("Confirming payment...");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    async function confirmPayment() {
      if (!sessionId || !orderId) {
        setMessage("Missing payment details. Please contact support.");
        return;
      }

      try {
        const response = await fetch(
          `/api/checkout/confirm?session_id=${encodeURIComponent(sessionId)}&order_id=${encodeURIComponent(orderId)}`,
          { method: "GET" },
        );
        const data = (await response.json()) as {
          success?: boolean;
          orderNumber?: string;
          error?: string;
        };

        if (!response.ok) {
          setMessage(data.error ?? "Unable to confirm payment.");
          return;
        }

        if (data.orderNumber) {
          setOrderNumber(data.orderNumber);
        }

        setMessage(
          data.success
            ? "Payment confirmed and your order is now processing."
            : "Payment is still pending. We will email confirmation shortly.",
        );
      } catch {
        setMessage("We could not verify payment automatically. Contact support if needed.");
      }
    }

    void confirmPayment();
  }, [orderId, sessionId]);

  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Order Confirmation</p>
      <h1 className="mt-3 font-serif text-5xl text-[var(--ink)]">Thank you for your order</h1>
      <p className="mt-5 max-w-xl text-[var(--muted)]">{message}</p>
      {orderNumber ? (
        <p className="mt-4 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink)]">
          Order number: {orderNumber}
        </p>
      ) : null}
    </section>
  );
}
