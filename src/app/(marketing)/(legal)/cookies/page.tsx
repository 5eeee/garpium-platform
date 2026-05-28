import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Cookies",
  description: "Политика cookies GARPIUM.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <Card className="mx-auto max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Legal
          </p>
          <h1 className="mt-4 text-heading font-black">Cookies</h1>
          <p className="mt-8 leading-8 text-muted-foreground">
            GARPIUM может использовать технические cookies и параметры аналитики
            для корректной работы сайта, сохранения источника заявки и улучшения
            пользовательского опыта.
          </p>
        </Card>
      </section>
    </main>
  );
}
