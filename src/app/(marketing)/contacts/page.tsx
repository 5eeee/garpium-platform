import type { Metadata } from "next";
import { Suspense } from "react";
import { LeadForm } from "@/components/marketing/lead-form";
import { MessengerLinks } from "@/components/marketing/messenger-links";
import { Card } from "@/components/ui/card";
import { getSiteSettings } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Контакты",
  description: "Связаться с GARPIUM: заявка, email, Telegram и быстрый контакт.",
  path: "/contacts",
});

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const settings = await getSiteSettings();

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium grid gap-8 py-12 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Contact
          </p>
          <h1 className="text-heading font-black">
            Расскажите о задаче
          </h1>
          <p className="text-lead text-muted-foreground">
            Ответим в течение {settings?.responseHours ?? 24} часов и предложим
            следующий шаг: созвон, оценку или быстрый аудит текущего сайта.
          </p>
          <div className="space-y-3 text-muted-foreground">
            <p>Email: {settings?.contactEmail ?? "hello@garpium.ru"}</p>
            <p>Телефон: {settings?.contactPhone ?? "+7 (900) 000-00-00"}</p>
            <p>Telegram: {settings?.contactTelegram ?? "@garpium"}</p>
            <p>Адрес: {settings?.contactAddress ?? "Россия, удалённо"}</p>
          </div>
          <MessengerLinks
            telegram={settings?.contactTelegram}
            whatsapp={settings?.contactWhatsapp}
          />
        </div>
        <Card>
          <Suspense fallback={<p>Загрузка формы...</p>}>
            <LeadForm
              source="contacts"
              responseHours={settings?.responseHours ?? 24}
            />
          </Suspense>
        </Card>
      </section>
    </main>
  );
}
