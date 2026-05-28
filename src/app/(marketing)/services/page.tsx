import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { getPublishedServices } from "@/lib/site-data";
import { buildSeoMetadata } from "@/lib/seo";

export const metadata: Metadata = buildSeoMetadata({
  title: "Услуги",
  description:
    "Лендинги, корпоративные сайты, интернет-магазины, веб-приложения, UI/UX и поддержка от GARPIUM.",
  path: "/services",
});

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <main className="min-h-screen bg-background">
      <section className="container-garpium py-12 md:py-20">
        <div className="max-w-3xl">
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            Услуги
          </p>
          <h1 className="mt-4 text-heading font-black">
            Услуги GARPIUM
          </h1>
          <p className="mt-5 text-lead text-muted-foreground">
            Собираем понятную систему: дизайн, разработка, SEO-подготовка,
            интеграции и админка для заявок.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link key={service.id} href={`/services/${service.slug}`}>
              <Card className="h-full transition hover:-translate-y-1 hover:border-accent/60">
                <p className="text-small-fluid text-accent">
                  {String(service.sortOrder).padStart(2, "0")}
                </p>
                <h2 className="mt-8 text-title font-black">{service.title}</h2>
                <p className="mt-3 text-muted-foreground">{service.excerpt}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
