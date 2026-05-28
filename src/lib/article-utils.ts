import type { ArticleKind } from "@prisma/client";

export type ArticleListItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string | null;
  coverImage?: string | null;
  tags: string[];
  publishedAt: Date | string | null;
  kind: ArticleKind;
};

const COVER_GRADIENTS = [
  "linear-gradient(135deg, #2a2a2a 0%, #1e1e1e 55%, #3d3a00 100%)",
  "linear-gradient(135deg, #1e1e1e 0%, #333 45%, #4a4800 100%)",
  "linear-gradient(135deg, #262626 0%, #1a1a1a 60%, #5c5900 100%)",
  "linear-gradient(135deg, #303030 0%, #1e1e1e 50%, #666400 100%)",
];

export function formatArticleDate(value: Date | string | null) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function isArticleNew(
  value: Date | string | null,
  days = 14,
) {
  if (!value) return false;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const diffMs = Date.now() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

export function getArticleCoverGradient(slug: string) {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash + slug.charCodeAt(i) * (i + 1)) % COVER_GRADIENTS.length;
  }
  return COVER_GRADIENTS[hash] ?? COVER_GRADIENTS[0];
}

export function collectArticleTags(articles: ArticleListItem[]) {
  const tags = new Set<string>();
  for (const article of articles) {
    for (const tag of article.tags) {
      tags.add(tag);
    }
  }
  return [...tags].sort((a, b) => a.localeCompare(b, "ru"));
}

export function filterArticles(
  articles: ArticleListItem[],
  query: string,
  activeTag: string | null,
) {
  const normalizedQuery = query.trim().toLowerCase();

  return articles.filter((article) => {
    const matchesTag =
      !activeTag || article.tags.includes(activeTag);
    if (!normalizedQuery) return matchesTag;

    const haystack = [
      article.title,
      article.excerpt,
      article.category ?? "",
      ...article.tags,
    ]
      .join(" ")
      .toLowerCase();

    return matchesTag && haystack.includes(normalizedQuery);
  });
}
