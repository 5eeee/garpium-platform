import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Согласие на обработку персональных данных",
  description: "Согласие на обработку персональных данных GARPIUM.",
  path: "/consent",
});

export default function ConsentPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <Card className="mx-auto max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Legal
          </p>
          <h1 className="mt-4 text-heading font-black">
            Согласие на обработку персональных данных
          </h1>
          <p className="mt-8 leading-8 text-muted-foreground">
            Отправляя форму на сайте, пользователь подтверждает согласие на
            обработку переданных данных для связи, подготовки оценки проекта,
            ведения заявки в CRM и улучшения качества сервиса GARPIUM.
          </p>
        </Card>
      </section>
    </main>
  );
}
