import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Политика конфиденциальности",
  description: "Политика конфиденциальности GARPIUM.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <Card className="mx-auto max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Legal
          </p>
          <h1 className="mt-4 text-heading font-black">Политика конфиденциальности</h1>
          <div className="mt-8 space-y-5 leading-8 text-muted-foreground">
            <p>
              GARPIUM обрабатывает данные, которые пользователь передаёт через
              формы сайта: имя, телефон, email, Telegram, описание проекта и UTM
              параметры.
            </p>
            <p>
              Данные используются для обработки заявки, связи с пользователем и
              улучшения качества сервиса. Доступ к заявкам имеют только
              авторизованные сотрудники с соответствующей ролью.
            </p>
            <p>
              Для вопросов по обработке данных:{" "}
              <Link className="text-accent" href="/contacts">
                свяжитесь с нами
              </Link>
              .
            </p>
          </div>
        </Card>
      </section>
    </main>
  );
}
