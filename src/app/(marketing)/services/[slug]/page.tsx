import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LeadForm } from "@/components/marketing/lead-form";
import { Card } from "@/components/ui/card";
import { getServiceBySlug, getSiteSettings } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};

  return {
    ...buildSeoMetadata({
      title: service.title,
      description: service.excerpt,
      path: `/services/${slug}`,
    }),
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const [settings, service] = await Promise.all([
    getSiteSettings(),
    getServiceBySlug(slug),
  ]);

  if (!service) notFound();

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium grid gap-8 py-12 md:py-20 lg:grid-cols-[1fr_420px]">
        <article>
          <Link href="/services" className="text-small-fluid font-semibold text-accent">
            ← Все услуги
          </Link>
          <h1 className="mt-6 text-heading font-black">
            {service.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lead text-muted-foreground">
            {service.excerpt}
          </p>
          <Card className="mt-10">
            <p className="whitespace-pre-line text-lead text-muted-foreground">
              {service.body}
            </p>
          </Card>
        </article>
        <Card className="h-fit">
          <h2 className="text-title font-black">Обсудить задачу</h2>
          <p className="mt-3 text-small-fluid text-muted-foreground">
            Ответим в течение {settings?.responseHours ?? 24} часов.
          </p>
          <div className="mt-6">
            <Suspense fallback={<p>Загрузка формы...</p>}>
              <LeadForm
                source="service"
                compact
                responseHours={settings?.responseHours ?? 24}
              />
            </Suspense>
          </div>
        </Card>
      </section>
    </main>
  );
}
