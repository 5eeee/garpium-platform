import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Условия использования",
  description: "Условия использования сайта GARPIUM.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <Card className="mx-auto max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Legal
          </p>
          <h1 className="mt-4 text-heading font-black">Условия использования</h1>
          <div className="mt-8 space-y-5 leading-8 text-muted-foreground">
            <p>
              Информация на сайте GARPIUM носит справочный характер и не является
              публичной офертой. Окончательные сроки, стоимость и состав работ
              фиксируются в договоре или коммерческом предложении.
            </p>
            <p>
              Пользователь обязуется передавать корректные контактные данные и
              не использовать формы сайта для спама или незаконных действий.
            </p>
          </div>
        </Card>
      </section>
    </main>
  );
}
