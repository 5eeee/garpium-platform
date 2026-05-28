"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArticleCover } from "@/components/marketing/article-cover";
import { SwipeCarousel } from "@/components/marketing/swipe-carousel";
import {
  collectArticleTags,
  filterArticles,
  formatArticleDate,
  isArticleNew,
  type ArticleListItem,
} from "@/lib/article-utils";
import { cn } from "@/lib/utils";

type ArticlesFeedProps = {
  articles: ArticleListItem[];
  basePath: "/blog" | "/news";
  variant?: "blog" | "news";
};

function FeedCard({
  article,
  basePath,
  variant,
  layout,
}: {
  article: ArticleListItem;
  basePath: "/blog" | "/news";
  variant: "blog" | "news";
  layout: "feed" | "grid";
}) {
  const dateLabel = formatArticleDate(article.publishedAt);
  const showNew = variant === "news" && isArticleNew(article.publishedAt);

  return (
    <Link
      href={`${basePath}/${article.slug}`}
      className={cn(
        "article-feed-card",
        layout === "feed" && "article-feed-card--feed",
        layout === "grid" && "article-feed-card--grid",
        variant === "news" && "article-feed-card--news",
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
        className="article-feed-card__cover"
      />
      <div className="article-feed-card__body">
        <div className="article-feed-card__meta">
          {article.category ? (
            <span className="article-feed-card__category">
              {article.category}
            </span>
          ) : null}
          {dateLabel ? (
            <time className="article-feed-card__date">{dateLabel}</time>
          ) : null}
        </div>
        <h2 className="article-feed-card__title">{article.title}</h2>
        <p className="article-feed-card__excerpt">{article.excerpt}</p>
        {article.tags.length > 0 ? (
          <div className="article-tags">
            {article.tags.map((tag) => (
              <span key={tag} className="article-tags__tag">
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export function ArticlesFeed({
  articles,
  basePath,
  variant = "blog",
}: ArticlesFeedProps) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tags = useMemo(() => collectArticleTags(articles), [articles]);
  const filtered = useMemo(
    () => filterArticles(articles, query, activeTag),
    [articles, query, activeTag],
  );

  return (
    <div className="articles-feed">
      <div className="articles-feed__toolbar">
        <label className="articles-feed__search">
          <span className="sr-only">Поиск</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск по заголовку, тексту или тегам"
            className="articles-feed__search-input"
          />
        </label>

        {tags.length > 0 ? (
          <div className="articles-feed__tags" role="list">
            <button
              type="button"
              role="listitem"
              className={cn(
                "articles-feed__tag-btn",
                !activeTag && "articles-feed__tag-btn--active",
              )}
              onClick={() => setActiveTag(null)}
            >
              #все
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                role="listitem"
                className={cn(
                  "articles-feed__tag-btn",
                  activeTag === tag && "articles-feed__tag-btn--active",
                )}
                onClick={() =>
                  setActiveTag((current) => (current === tag ? null : tag))
                }
              >
                #{tag}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <p className="articles-feed__empty text-lead text-muted-foreground">
          Ничего не найдено. Попробуйте другой запрос или тег.
        </p>
      ) : (
        <>
          <div className="articles-feed__carousel">
            <SwipeCarousel>
              {filtered.map((article) => (
                <FeedCard
                  key={article.id}
                  article={article}
                  basePath={basePath}
                  variant={variant}
                  layout="grid"
                />
              ))}
            </SwipeCarousel>
          </div>
        </>
      )}
    </div>
  );
}
