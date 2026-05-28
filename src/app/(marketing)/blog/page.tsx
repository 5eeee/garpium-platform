import type { Metadata } from "next";
import { ArticlesFeed } from "@/components/marketing/articles-feed";
import { getPublishedArticles } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Блог",
  description: "Экспертные материалы GARPIUM про сайты, CMS/CRM, SEO и конверсию.",
  path: "/blog",
});

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const articles = await getPublishedArticles("BLOG");

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <div className="max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Блог
          </p>
          <h1 className="mt-4 text-heading font-black">Блог GARPIUM</h1>
          <p className="mt-5 text-lead text-muted-foreground">
            SEO, дизайн, разработка и управление лидами без визуального шума.
          </p>
        </div>
        <div className="mt-10">
          <ArticlesFeed articles={articles} basePath="/blog" variant="blog" />
        </div>
      </section>
    </main>
  );
}
