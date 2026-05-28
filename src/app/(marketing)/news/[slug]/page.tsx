import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getArticleBySlug } from "@/lib/site-data";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug("NEWS", slug);
  if (!article) return {};
  return buildSeoMetadata({
    title: article.ogTitle ?? article.seoTitle ?? article.title,
    description: article.ogDescription ?? article.seoDescription ?? article.excerpt,
    path: `/news/${slug}`,
    canonical: article.canonical,
    type: "article",
    image: article.coverImage,
    publishedTime: article.publishedAt?.toISOString(),
    modifiedTime: article.updatedAt.toISOString(),
  });
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug("NEWS", slug);

  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    author: { "@type": "Organization", name: article.author ?? "GARPIUM" },
    url: absoluteUrl(`/news/${slug}`),
    image: article.coverImage ? [article.coverImage] : [absoluteUrl("/og-default.svg")],
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
  };

  return (
    <main className="min-h-screen bg-background">
      <article className="container-garpium py-12 md:py-20">
        <Card className="mx-auto max-w-4xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            {article.category ?? "News"}
          </p>
          <h1 className="mt-4 text-heading font-black">
            {article.title}
          </h1>
          <p className="mt-5 text-lead text-muted-foreground">
            {article.excerpt}
          </p>
          <div className="mt-10 whitespace-pre-line text-lead text-muted-foreground">
            {article.body}
          </div>
        </Card>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
