"use client";

import { useState } from "react";
import Link from "next/link";
import { StarRating } from "@/components/star-rating";

type AdminReview = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  reviewerName: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  createdAt: string;
};

export function AdminReviewManager({ initialReviews }: { initialReviews: AdminReview[] }) {
  const [reviews, setReviews] = useState(initialReviews);

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this review?")) return;
    const response = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (response.ok) {
      setReviews((current) => current.filter((r) => r.id !== id));
    }
  }

  async function handleVerify(id: string, verified: boolean) {
    const response = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verified }),
    });
    if (response.ok) {
      setReviews((current) => current.map((r) => (r.id === id ? { ...r, verified } : r)));
    }
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] p-12 text-center">
        <p className="text-[var(--muted)]">No reviews yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/shop/${review.productSlug}`}
                  className="text-sm font-semibold text-[var(--accent)] hover:underline"
                  target="_blank"
                >
                  {review.productName}
                </Link>
                {review.verified ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
                    Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
                    Unverified
                  </span>
                )}
              </div>
              <StarRating rating={review.rating} size="sm" />
              <p className="font-semibold text-[var(--ink)]">{review.title}</p>
              <p className="max-w-2xl text-sm text-[var(--muted)]">{review.body}</p>
              <p className="text-xs text-[var(--muted)]">
                — {review.reviewerName} ·{" "}
                {new Date(review.createdAt).toLocaleDateString("en-KE", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>

            <div className="flex gap-2">
              {!review.verified ? (
                <button
                  type="button"
                  onClick={() => void handleVerify(review.id, true)}
                  className="rounded-full border border-emerald-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700 hover:bg-emerald-50"
                >
                  Verify
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleVerify(review.id, false)}
                  className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Unverify
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleDelete(review.id)}
                className="rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
