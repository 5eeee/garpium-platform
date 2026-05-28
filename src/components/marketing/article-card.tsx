import Link from "next/link";
import { Card } from "@/components/ui/card";
import { ArticleCover } from "@/components/marketing/article-cover";

export function ArticleCard({
  article,
  basePath,
}: {
  article: {
    slug: string;
    title: string;
    excerpt: string;
    category: string | null;
    coverImage?: string | null;
    tags: string[];
    kind: string;
  };
  basePath: "/blog" | "/news";
}) {
  return (
    <Link href={`${basePath}/${article.slug}`}>
      <Card className="h-full overflow-hidden p-0 transition hover:-translate-y-1 hover:border-accent/60">
        <ArticleCover
          slug={article.slug}
          title={article.title}
          category={article.category}
          coverImage={article.coverImage}
          className="aspect-[16/10] rounded-none"
        />
        <div className="p-5">
          <p className="text-small-fluid text-accent">
            {article.category ?? (article.kind === "BLOG" ? "Блог" : "Новости")}
          </p>
          <h2 className="mt-4 text-title font-black">{article.title}</h2>
          <p className="mt-4 text-muted-foreground">{article.excerpt}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-button border border-border px-3 py-1 text-small-fluid text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
}
