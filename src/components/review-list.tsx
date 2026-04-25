"use client";

import { useState } from "react";
import { ProductReview } from "@/lib/types";
import { StarRating, RatingBar } from "@/components/star-rating";
import { ReviewForm } from "@/components/review-form";
import { formatRating } from "@/lib/format";

type Props = {
  productId: string;
  initialReviews: ProductReview[];
  avgRating: number;
  reviewCount: number;
};

function ratingBreakdown(reviews: ProductReview[]) {
  const counts = [0, 0, 0, 0, 0];
  for (const r of reviews) {
    if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1]++;
  }
  return counts.reverse();
}

export function ReviewList({ productId, initialReviews, avgRating, reviewCount }: Props) {
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [showAll, setShowAll] = useState(false);

  const avg = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : avgRating;

  const breakdown = ratingBreakdown(reviews);
  const displayed = showAll ? reviews : reviews.slice(0, 5);
  const total = reviews.length || reviewCount;

  function handleReviewAdded(review: ProductReview) {
    setReviews((prev) => [review, ...prev]);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl text-[var(--ink)]">Customer Reviews</h2>
          {total > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <StarRating rating={avg} size="lg" />
              <span className="text-lg font-semibold text-[var(--ink)]">{formatRating(avg)}</span>
              <span className="text-sm text-[var(--muted)]">out of 5 ({total} {total === 1 ? "review" : "reviews"})</span>
            </div>
          )}
        </div>
        <ReviewForm productId={productId} onReviewAdded={handleReviewAdded} />
      </div>

      {total > 0 && (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <p className="text-sm font-semibold text-[var(--ink)]">Rating Breakdown</p>
            {["5 stars", "4 stars", "3 stars", "2 stars", "1 star"].map((label, i) => (
              <RatingBar
                key={label}
                label={label}
                count={breakdown[i]}
                total={reviews.length || total}
              />
            ))}
          </div>

          <div className="space-y-4">
            {displayed.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
            {reviews.length > 5 && !showAll && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="text-sm font-semibold text-[var(--accent)] underline"
              >
                Show all {reviews.length} reviews
              </button>
            )}
          </div>
        </div>
      )}

      {total === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center">
          <p className="text-[var(--muted)]">No reviews yet. Be the first to review this product!</p>
        </div>
      )}
    </section>
  );
}

function ReviewCard({ review }: { review: ProductReview }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <StarRating rating={review.rating} size="sm" />
            {review.verified && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
                Verified Purchase
              </span>
            )}
          </div>
          <p className="mt-1 font-semibold text-[var(--ink)]">{review.title}</p>
        </div>
        <time className="shrink-0 text-xs text-[var(--muted)]">
          {new Date(review.createdAt).toLocaleDateString("en-KE", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </time>
      </div>
      <p className="text-sm leading-relaxed text-[var(--muted)]">{review.body}</p>
      <p className="text-xs text-[var(--muted)]">— {review.reviewerName}</p>
    </div>
  );
}
