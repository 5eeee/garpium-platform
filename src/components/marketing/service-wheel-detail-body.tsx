import { getServiceWheelContent } from "@/lib/service-details";
import { cn } from "@/lib/utils";

type ServiceWheelDetailBodyProps = {
  slug: string;
  excerpt: string;
  className?: string;
  layout?: "inline" | "modal";
};

export function ServiceWheelDetailBody({
  slug,
  excerpt,
  className,
  layout = "modal",
}: ServiceWheelDetailBodyProps) {
  const content = getServiceWheelContent(slug, excerpt);

  return (
    <div className={className}>
      <article className="services-wheel-detail__intro-card">
        <span className="services-wheel-detail__eyebrow">Landing</span>
        <p className="services-wheel-detail__intro">{content.intro}</p>
      </article>
      <div
        className={cn(
          "services-wheel-detail__sections",
          layout === "inline" && "services-wheel-detail__sections--columns",
          layout === "modal" && "services-wheel-detail__sections--modal",
        )}
      >
        {content.sections.map((section, index) => (
          <div
            key={section.title}
            className={cn(
              "services-wheel-detail__section",
              layout === "modal" && "services-wheel-detail__section--card",
              layout === "modal" && index === content.sections.length - 1 && "services-wheel-detail__section--wide",
            )}
          >
            <h4 className="services-wheel-detail__section-title">{section.title}</h4>
            <ul className="services-wheel-detail__list">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
