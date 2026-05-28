import type { Service } from "@prisma/client";
import { SectionHeader } from "@/components/marketing/section-header";
import { ServicesTimeline } from "@/components/marketing/services-timeline";

type ServicesSectionProps = {
  services: Service[];
};

export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section
      className="home-section home-section--pair-top container-garpium scroll-mt-28"
      id="services"
    >
      <SectionHeader
        align="right"
        kicker="Услуги"
        title="Форматы, которые закрывают конкретную бизнес-задачу"
        description="Подберём решение под цель: быстро проверить спрос, усилить доверие к компании, запустить продажи или собрать полноценный веб-продукт."
      />

      <ServicesTimeline
        services={services.map((service) => ({
          id: service.id,
          slug: service.slug,
          title: service.title,
          excerpt: service.excerpt,
          sortOrder: service.sortOrder,
        }))}
      />
    </section>
  );
}
