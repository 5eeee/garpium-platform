"use client";

import Link from "next/link";
import { SwipeCarousel } from "@/components/marketing/swipe-carousel";

export type ReviewListItem = {
  id: string;
  name: string;
  role: string | null;
  text: string;
  websiteUrl: string | null;
  rating: number;
};

type ReviewsSectionProps = {
  reviews: ReviewListItem[];
};

function ReviewSlideCard({ review }: { review: ReviewListItem }) {
  return (
    <article className="review-slide-card">
      <p className="review-slide-card__rating text-accent">
        {"★".repeat(review.rating)}
      </p>
      <p className="review-slide-card__text">{review.text}</p>
      <div className="review-slide-card__footer">
        <div>
          <p className="review-slide-card__company">{review.name}</p>
          {review.role ? (
            <p className="review-slide-card__role">{review.role}</p>
          ) : null}
        </div>
        {review.websiteUrl ? (
          <Link
            href={review.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="review-slide-card__link"
          >
            Перейти на сайт →
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  if (reviews.length === 0) return null;

  return (
    <section className="home-section container-garpium scroll-mt-28" id="reviews">
      <div className="articles-section__head">
        <div className="articles-section__intro">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Клиенты
          </p>
          <h2 className="text-heading font-black">Что говорят клиенты</h2>
        </div>
      </div>

      <div className="reviews-section__carousel">
        <SwipeCarousel>
          {reviews.map((review) => (
            <ReviewSlideCard key={review.id} review={review} />
          ))}
        </SwipeCarousel>
      </div>
    </section>
  );
}
