"use client";

import { ServicesMobileWheel } from "@/components/marketing/services-mobile-wheel";

export type ServiceTimelineItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  sortOrder: number;
};

type ServicesTimelineProps = {
  services: ServiceTimelineItem[];
};

export function ServicesTimeline({ services }: ServicesTimelineProps) {
  const ordered = [...services].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="services-timeline">
      <div className="services-timeline__shell">
        <ServicesMobileWheel services={ordered} />
      </div>
    </div>
  );
}
