import type { Metadata } from "next";
import { ArticlesFeed } from "@/components/marketing/articles-feed";
import { getPublishedArticles } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Новости",
  description: "Новости, релизы и обновления GARPIUM.",
  path: "/news",
});

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const articles = await getPublishedArticles("NEWS");

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <div className="max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Новости
          </p>
          <h1 className="mt-4 text-heading font-black">Новости GARPIUM</h1>
          <p className="mt-5 text-lead text-muted-foreground">
            Релизы, события и обновления платформы.
          </p>
        </div>
        <div className="mt-10">
          <ArticlesFeed articles={articles} basePath="/news" variant="news" />
        </div>
      </section>
    </main>
  );
}
