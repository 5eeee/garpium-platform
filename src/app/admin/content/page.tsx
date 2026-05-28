import {
  updateSiteSettingsAction,
  upsertCaseAction,
  upsertReviewAction,
  upsertServiceAction,
} from "@/app/admin/content/actions";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function pretty(value: unknown) {
  return JSON.stringify(value ?? [], null, 2);
}

export default async function AdminContentPage() {
  const [settings, services, cases, reviews] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.caseStudy.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.review.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <main className="space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CMS
        </p>
        <h1 className="mt-3 text-heading font-black">
          Контент сайта
        </h1>
      </div>

      <Card>
        <h2 className="text-title font-black">Настройки сайта</h2>
        <form action={updateSiteSettingsAction} className="mt-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["heroTitle", "Hero title", settings?.heroTitle],
              ["heroSubtitle", "Hero subtitle", settings?.heroSubtitle],
              ["heroOfferA", "Hero offer A", settings?.heroOfferA],
              ["heroOfferB", "Hero offer B", settings?.heroOfferB],
              ["contactEmail", "Email", settings?.contactEmail],
              ["contactPhone", "Phone", settings?.contactPhone],
              ["contactTelegram", "Telegram", settings?.contactTelegram],
              ["contactWhatsapp", "WhatsApp", settings?.contactWhatsapp],
              ["contactAddress", "Address", settings?.contactAddress],
              ["responseHours", "Response hours", settings?.responseHours ?? 24],
            ].map(([name, label, value]) => (
              <label
                key={String(name)}
                className="flex flex-col gap-2 text-sm text-muted-foreground"
              >
                {String(label)}
                <input
                  name={String(name)}
                  defaultValue={String(value ?? "")}
                  className="rounded-input border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent"
                />
              </label>
            ))}
          </div>
          {[
            ["stats", "Stats JSON", settings?.stats],
            ["faq", "FAQ JSON", settings?.faq],
            ["menuLinks", "Menu links JSON", settings?.menuLinks],
          ].map(([name, label, value]) => (
            <label
              key={String(name)}
              className="flex flex-col gap-2 text-sm text-muted-foreground"
            >
              {String(label)}
              <textarea
                name={String(name)}
                defaultValue={pretty(value)}
                className="min-h-40 rounded-input border border-border bg-background px-4 py-3 font-mono text-sm text-foreground outline-none focus:border-accent"
              />
            </label>
          ))}
          <button className="rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground">
            Сохранить настройки
          </button>
        </form>
      </Card>

      <Card>
        <h2 className="text-title font-black">Кейсы</h2>
        <div className="mt-6 space-y-4">
          {cases.map((caseItem) => (
            <form
              key={caseItem.id}
              action={upsertCaseAction}
              className="grid gap-3 rounded-card border border-border p-4"
            >
              <input type="hidden" name="id" value={caseItem.id} />
              <div className="grid gap-3 md:grid-cols-3">
                <input name="title" defaultValue={caseItem.title} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="slug" defaultValue={caseItem.slug} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="sortOrder" type="number" defaultValue={caseItem.sortOrder} className="rounded-input border border-border bg-background px-3 py-2" />
              </div>
              <input name="tldr" defaultValue={caseItem.tldr} className="rounded-input border border-border bg-background px-3 py-2" />
              <textarea name="challenge" defaultValue={caseItem.challenge} className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
              <textarea name="solution" defaultValue={caseItem.solution} className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
              <input name="technologies" defaultValue={caseItem.technologies.join(", ")} className="rounded-input border border-border bg-background px-3 py-2" />
              <textarea name="results" defaultValue={caseItem.results ?? ""} className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input name="published" type="checkbox" defaultChecked={caseItem.published} className="accent-accent" />
                Опубликовано
              </label>
              <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
                Сохранить кейс
              </button>
            </form>
          ))}
          <form action={upsertCaseAction} className="grid gap-3 rounded-card border border-dashed border-border p-4">
            <h3 className="font-bold">Новый кейс</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <input name="title" placeholder="Название" className="rounded-input border border-border bg-background px-3 py-2" />
              <input name="slug" placeholder="slug" className="rounded-input border border-border bg-background px-3 py-2" />
              <input name="sortOrder" type="number" defaultValue={99} className="rounded-input border border-border bg-background px-3 py-2" />
            </div>
            <input name="tldr" placeholder="TL;DR" className="rounded-input border border-border bg-background px-3 py-2" />
            <textarea name="challenge" placeholder="Задача" className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
            <textarea name="solution" placeholder="Решение" className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
            <input name="technologies" placeholder="Next.js, Prisma" className="rounded-input border border-border bg-background px-3 py-2" />
            <textarea name="results" placeholder="Результаты" className="min-h-20 rounded-input border border-border bg-background px-3 py-2" />
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input name="published" type="checkbox" defaultChecked className="accent-accent" />
              Опубликовано
            </label>
            <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
              Создать кейс
            </button>
          </form>
        </div>
      </Card>

      <Card>
        <h2 className="text-title font-black">Услуги</h2>
        <div className="mt-6 space-y-4">
          {services.map((service) => (
            <form
              key={service.id}
              action={upsertServiceAction}
              className="grid gap-3 rounded-card border border-border p-4"
            >
              <input type="hidden" name="id" value={service.id} />
              <div className="grid gap-3 md:grid-cols-3">
                <input name="title" defaultValue={service.title} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="slug" defaultValue={service.slug} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="sortOrder" type="number" defaultValue={service.sortOrder} className="rounded-input border border-border bg-background px-3 py-2" />
              </div>
              <input name="excerpt" defaultValue={service.excerpt} className="rounded-input border border-border bg-background px-3 py-2" />
              <textarea name="body" defaultValue={service.body} className="min-h-24 rounded-input border border-border bg-background px-3 py-2" />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input name="published" type="checkbox" defaultChecked={service.published} className="accent-accent" />
                Опубликовано
              </label>
              <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
                Сохранить услугу
              </button>
            </form>
          ))}
          <form action={upsertServiceAction} className="grid gap-3 rounded-card border border-dashed border-border p-4">
            <h3 className="font-bold">Новая услуга</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <input name="title" placeholder="Название" className="rounded-input border border-border bg-background px-3 py-2" />
              <input name="slug" placeholder="slug" className="rounded-input border border-border bg-background px-3 py-2" />
              <input name="sortOrder" type="number" defaultValue={99} className="rounded-input border border-border bg-background px-3 py-2" />
            </div>
            <input name="excerpt" placeholder="Краткое описание" className="rounded-input border border-border bg-background px-3 py-2" />
            <textarea name="body" placeholder="Описание" className="min-h-24 rounded-input border border-border bg-background px-3 py-2" />
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input name="published" type="checkbox" defaultChecked className="accent-accent" />
              Опубликовано
            </label>
            <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
              Создать услугу
            </button>
          </form>
        </div>
      </Card>

      <Card>
        <h2 className="text-title font-black">Отзывы</h2>
        <div className="mt-6 space-y-4">
          {reviews.map((review) => (
            <form
              key={review.id}
              action={upsertReviewAction}
              className="grid gap-3 rounded-card border border-border p-4"
            >
              <input type="hidden" name="id" value={review.id} />
              <div className="grid gap-3 md:grid-cols-4">
                <input name="name" defaultValue={review.name} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="role" defaultValue={review.role ?? ""} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="websiteUrl" defaultValue={review.websiteUrl ?? ""} placeholder="https://..." className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="rating" type="number" min={1} max={5} defaultValue={review.rating} className="rounded-input border border-border bg-background px-3 py-2" />
                <input name="sortOrder" type="number" defaultValue={review.sortOrder} className="rounded-input border border-border bg-background px-3 py-2" />
              </div>
              <textarea name="text" defaultValue={review.text} className="min-h-24 rounded-input border border-border bg-background px-3 py-2" />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input name="published" type="checkbox" defaultChecked={review.published} className="accent-accent" />
                Опубликовано
              </label>
              <button className="w-fit rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
                Сохранить отзыв
              </button>
            </form>
          ))}
        </div>
      </Card>
    </main>
  );
}
