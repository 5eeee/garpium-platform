import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { ApproachSection } from "@/components/marketing/approach-section";
import { ServicesSection } from "@/components/marketing/services-section";
import { SectionHeader } from "@/components/marketing/section-header";
import { StatsSection } from "@/components/marketing/stats-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { Calculator } from "@/components/marketing/calculator";
import { DiscussModalTrigger } from "@/components/marketing/discuss-modal";
import { ArticlesSection } from "@/components/marketing/articles-section";
import { ReviewsSection } from "@/components/marketing/reviews-section";
import { LeadForm } from "@/components/marketing/lead-form";
import { MessengerLinks } from "@/components/marketing/messenger-links";
import { buildSeoMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import {
  getFaqItems,
  getCalculatorConfig,
  getPublishedArticles,
  getPublishedCases,
  getPublishedReviews,
  getPublishedServices,
  getSiteSettings,
  getStats,
} from "@/lib/site-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "GARPIUM - сайты, CMS/CRM и веб-сервисы для заявок",
  description:
    "Проектируем и разрабатываем сайты, лендинги, веб-сервисы и CMS/CRM с фокусом на заявки, скорость, SEO и понятную админку.",
  path: "/",
});

export default async function HomePage() {
  let settings: Awaited<ReturnType<typeof getSiteSettings>> = null;
  let services: Awaited<ReturnType<typeof getPublishedServices>> = [];
  let cases: Awaited<ReturnType<typeof getPublishedCases>> = [];
  let calculatorConfig: Awaited<ReturnType<typeof getCalculatorConfig>> = null;
  let reviews: Awaited<ReturnType<typeof getPublishedReviews>> = [];
  let blogArticles: Awaited<ReturnType<typeof getPublishedArticles>> = [];
  let newsArticles: Awaited<ReturnType<typeof getPublishedArticles>> = [];

  try {
    [
      settings,
      services,
      cases,
      calculatorConfig,
      reviews,
      blogArticles,
      newsArticles,
    ] = await Promise.all([
      getSiteSettings(),
      getPublishedServices(),
      getPublishedCases(3),
      getCalculatorConfig(),
      getPublishedReviews(6),
      getPublishedArticles("BLOG", 6),
      getPublishedArticles("NEWS", 6),
    ]);
  } catch (error) {
    console.error("[home] data load failed", error);
  }
  const stats = getStats(settings);
  const faq = getFaqItems(settings);

  const heroSubtitle =
    settings?.heroSubtitle ??
    "Проектируем путь клиента, собираем быстрый интерфейс и подключаем формы, аналитику, CMS и CRM, чтобы сайт не просто выглядел дорого, а приводил обращения.";

  const jsonLd = [organizationJsonLd(), websiteJsonLd()];

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium pt-4">
        <div className="hero-shell @container overflow-hidden rounded-section bg-hero-bg p-4 text-hero-fg ph:p-5 tab:p-6 lap:p-8 desk:p-10 wide:p-12">
          <HeroSection heroSubtitle={heroSubtitle} />
        </div>
      </section>

      <StatsSection stats={stats} />

      <ApproachSection />

      <ServicesSection services={services} />

      <section className="home-section container-garpium scroll-mt-28" id="cases">
        <div className="rounded-section border border-border bg-black/25 p-5 md:p-8">
          <SectionHeader
            action={
              <Link href="/cases" className="text-small-fluid font-semibold text-accent">
                Смотреть кейсы →
              </Link>
            }
            kicker="Cases"
            title="Проекты, где дизайн связан с бизнес-результатом"
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {cases.map((caseItem) => (
              <Link key={caseItem.id} href={`/cases/${caseItem.slug}`}>
                <Card className="h-full bg-white/[0.04]">
                  <h3 className="text-title font-black">{caseItem.title}</h3>
                  <p className="mt-3 text-muted-foreground">{caseItem.tldr}</p>
                  <p className="mt-8 text-small-fluid text-accent">
                    {caseItem.results ?? "Подробнее о результате"}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {calculatorConfig ? (
        <Calculator
          config={{
            basePrices: calculatorConfig.basePrices as Record<string, number>,
            multipliers: calculatorConfig.multipliers as {
              design: Record<string, number>;
              content: Record<string, number>;
              pages: { min: number; max: number | null; value: number }[];
            },
            addons: calculatorConfig.addons as Record<string, number>,
            roundingStep: calculatorConfig.roundingStep,
            rangePercent: calculatorConfig.rangePercent,
          }}
          responseHours={settings?.responseHours ?? 24}
        />
      ) : null}

      <ArticlesSection
        id="blog"
        kicker="Блог"
        title="Блог GARPIUM"
        articles={blogArticles}
        basePath="/blog"
        allLinkLabel="Все статьи"
        variant="blog"
      />

      <ArticlesSection
        id="news"
        kicker="Новости"
        title="Новости GARPIUM"
        articles={newsArticles}
        basePath="/news"
        allLinkLabel="Все новости"
        variant="news"
      />

      <ReviewsSection
        reviews={reviews.map((review) => ({
          id: review.id,
          name: review.name,
          role: review.role,
          text: review.text,
          websiteUrl: review.websiteUrl,
          rating: review.rating,
        }))}
      />

      <section className="home-section container-garpium">
        <div className="rounded-section bg-accent p-6 text-accent-foreground md:p-10">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-3xl space-y-1.5">
              <h2 className="text-heading font-black">
                Есть задача? Превратим её в понятный план запуска.
              </h2>
              <p className="text-lead opacity-80">
                Разберём цель, подскажем формат сайта и покажем, с какого этапа
                выгоднее начать.
              </p>
            </div>
            <DiscussModalTrigger variant="secondary">
              Обсудить проект
            </DiscussModalTrigger>
          </div>
        </div>
      </section>

      <section className="home-section container-garpium grid gap-8 lg:grid-cols-2 lg:items-start">
        <SectionHeader className="mb-0" kicker="FAQ" title="Частые вопросы" />
        <Accordion items={faq} />
      </section>

      <section
        id="contacts"
        className="home-section container-garpium scroll-mt-28 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start"
      >
        <div>
          <SectionHeader
            className="mb-0"
            kicker="Contact"
            title="Расскажите о проекте"
            description={`Опишите задачу в двух-трёх предложениях. Мы сохраним заявку в CRM и вернёмся с первым ответом в течение ${settings?.responseHours ?? 24} часов.`}
          />
          <div className="mt-5 space-y-2 text-small-fluid text-muted-foreground">
            <p>Email: {settings?.contactEmail ?? "hello@garpium.ru"}</p>
            <p>Telegram: {settings?.contactTelegram ?? "@garpium"}</p>
          </div>
          <div className="mt-5">
            <MessengerLinks
              telegram={settings?.contactTelegram}
              whatsapp={settings?.contactWhatsapp}
            />
          </div>
        </div>
        <Card>
          <Suspense fallback={<p>Загрузка формы...</p>}>
            <LeadForm responseHours={settings?.responseHours ?? 24} />
          </Suspense>
        </Card>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
