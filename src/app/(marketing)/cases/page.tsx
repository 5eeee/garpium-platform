import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { getPublishedCases } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Кейсы",
  description: "Примеры проектов GARPIUM: сайты, сервисы, CMS/CRM и e-commerce.",
  path: "/cases",
});

export const dynamic = "force-dynamic";

export default async function CasesPage() {
  const cases = await getPublishedCases();

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <div className="max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Cases
          </p>
          <h1 className="mt-4 text-heading font-black">
            Кейсы и результаты
          </h1>
          <p className="mt-5 text-lead text-muted-foreground">
            Показываем задачи, решения, технологии и измеримый эффект для
            бизнеса.
          </p>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {cases.map((caseItem) => (
            <Link key={caseItem.id} href={`/cases/${caseItem.slug}`}>
              <Card className="h-full transition hover:-translate-y-1 hover:border-accent/60">
                <h2 className="text-title font-black">{caseItem.title}</h2>
                <p className="mt-4 text-muted-foreground">{caseItem.tldr}</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {caseItem.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-button border border-border px-3 py-1 text-xs text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
