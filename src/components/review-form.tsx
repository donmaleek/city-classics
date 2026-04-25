"use client";

import { FormEvent, useState } from "react";
import { ProductReview } from "@/lib/types";

type Props = {
  productId: string;
  onReviewAdded: (review: ProductReview) => void;
};

export function ReviewForm({ productId, onReviewAdded }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      productId,
      reviewerName: String(formData.get("reviewerName") ?? ""),
      rating,
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
    };

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { review?: ProductReview; error?: string };

      if (!response.ok || !data.review) {
        setMessage(data.error ?? "Unable to submit review.");
        return;
      }

      onReviewAdded(data.review);
      setOpen(false);
      event.currentTarget.reset();
      setRating(5);
      setMessage(null);
    } catch {
      setMessage("Unable to submit review. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-[var(--market-accent)] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.1em] text-slate-900 transition hover:brightness-95"
      >
        Write a Review
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-2xl text-[var(--ink)]">Write a Review</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs uppercase tracking-[0.1em] text-[var(--muted)]"
        >
          Cancel
        </button>
      </div>

      <div>
        <p className="mb-2 text-sm text-[var(--muted)]">Your Rating</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
              aria-label={`${star} star`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-7 w-7 transition"
                fill={star <= (hovered || rating) ? "#f59e0b" : "none"}
                stroke={star <= (hovered || rating) ? "#f59e0b" : "#d1d5db"}
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <label className="block space-y-1 text-sm text-[var(--muted)]">
        Your Name
        <input required name="reviewerName" className="field" placeholder="e.g. John M." />
      </label>

      <label className="block space-y-1 text-sm text-[var(--muted)]">
        Review Title
        <input required name="title" className="field" placeholder="e.g. Great quality suit!" />
      </label>

      <label className="block space-y-1 text-sm text-[var(--muted)]">
        Your Review
        <textarea
          required
          name="body"
          className="field min-h-28"
          placeholder="Share your experience with this product..."
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.1em] text-[var(--surface)] disabled:opacity-50"
      >
        {pending ? "Submitting..." : "Submit Review"}
      </button>

      {message ? (
        <p className="text-sm text-red-600">{message}</p>
      ) : null}
    </form>
  );
}
