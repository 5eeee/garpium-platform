import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getCaseBySlug } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const caseItem = await getCaseBySlug(slug);
  if (!caseItem) return {};

  return {
    ...buildSeoMetadata({
      title: caseItem.title,
      description: caseItem.tldr,
      path: `/cases/${slug}`,
    }),
  };
}

export default async function CaseDetailPage({ params }: Props) {
  const { slug } = await params;
  const caseItem = await getCaseBySlug(slug);

  if (!caseItem) notFound();

  return (
    <main className="min-h-screen bg-background">
      <article className="container-garpium py-12 md:py-20">
        <Link href="/cases" className="text-small-fluid font-semibold text-accent">
          ← Все кейсы
        </Link>
        <div className="mt-6 max-w-4xl">
          <h1 className="text-heading font-black">
            {caseItem.title}
          </h1>
          <p className="mt-5 text-lead text-muted-foreground">
            {caseItem.tldr}
          </p>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <Card>
            <p className="text-small-fluid font-bold uppercase tracking-[0.25em] text-accent">
              Задача
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              {caseItem.challenge}
            </p>
          </Card>
          <Card>
            <p className="text-small-fluid font-bold uppercase tracking-[0.25em] text-accent">
              Решение
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              {caseItem.solution}
            </p>
          </Card>
          <Card>
            <p className="text-small-fluid font-bold uppercase tracking-[0.25em] text-accent">
              Результат
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              {caseItem.results ?? "Результаты уточняются."}
            </p>
          </Card>
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {caseItem.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-button border border-border px-4 py-2 text-small-fluid text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </article>
    </main>
  );
}
