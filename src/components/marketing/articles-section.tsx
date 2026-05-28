"use client";

import Link from "next/link";
import { ArticleCover } from "@/components/marketing/article-cover";
import { SwipeCarousel } from "@/components/marketing/swipe-carousel";
import {
  formatArticleDate,
  isArticleNew,
  type ArticleListItem,
} from "@/lib/article-utils";
import { cn } from "@/lib/utils";

type ArticlesSectionProps = {
  id: string;
  kicker: string;
  title: string;
  articles: ArticleListItem[];
  basePath: "/blog" | "/news";
  allLinkLabel: string;
  variant?: "blog" | "news";
};

function ArticleTags({
  category,
  tags,
  limit = 3,
}: {
  category: string | null;
  tags: string[];
  limit?: number;
}) {
  const visibleTags = tags.slice(0, limit);

  return (
    <div className="article-tags">
      {category ? (
        <span className="article-tags__category">{category}</span>
      ) : null}
      {visibleTags.map((tag) => (
        <span key={tag} className="article-tags__tag">
          #{tag}
        </span>
      ))}
    </div>
  );
}

function ArticleSlideCard({
  article,
  basePath,
  variant,
}: {
  article: ArticleListItem;
  basePath: "/blog" | "/news";
  variant: "blog" | "news";
}) {
  const dateLabel = formatArticleDate(article.publishedAt);
  const showNew = variant === "news" && isArticleNew(article.publishedAt);

  return (
    <Link
      href={`${basePath}/${article.slug}`}
      className={cn(
        "article-slide-card",
        variant === "news" && "article-slide-card--news",
      )}
    >
      {showNew ? (
        <span className="article-badge-new article-badge-new--corner">NEW</span>
      ) : null}
      <ArticleCover
        slug={article.slug}
        title={article.title}
        category={article.category}
        coverImage={article.coverImage}
        className="article-slide-card__cover"
      />
      <div className="article-slide-card__body">
        <div className="article-slide-card__meta">
          {dateLabel ? (
            <time className="article-slide-card__date">{dateLabel}</time>
          ) : null}
        </div>
        <h3 className="article-slide-card__title">{article.title}</h3>
        <p className="article-slide-card__excerpt">{article.excerpt}</p>
        <ArticleTags category={article.category} tags={article.tags} />
      </div>
    </Link>
  );
}

export function ArticlesSection({
  id,
  kicker,
  title,
  articles,
  basePath,
  allLinkLabel,
  variant = "blog",
}: ArticlesSectionProps) {
  if (articles.length === 0) return null;

  return (
    <section className="home-section container-garpium scroll-mt-28" id={id}>
      <div className="articles-section__head">
        <div className="articles-section__intro">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            {kicker}
          </p>
          <h2 className="text-heading font-black">{title}</h2>
        </div>
        <Link
          href={basePath}
          className="articles-section__all-link text-small-fluid font-semibold text-accent"
        >
          {allLinkLabel} →
        </Link>
      </div>

      <div className="articles-section__carousel">
        <SwipeCarousel>
          {articles.map((article) => (
            <ArticleSlideCard
              key={article.id}
              article={article}
              basePath={basePath}
              variant={variant}
            />
          ))}
        </SwipeCarousel>
      </div>
    </section>
  );
}

export type { ArticleListItem };
