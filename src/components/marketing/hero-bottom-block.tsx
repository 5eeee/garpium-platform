"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { DiscussModalTrigger } from "@/components/marketing/discuss-modal";
import { cn } from "@/lib/utils";

const heroCtaClassName =
  "hero-cta-btn inline-flex min-h-12 w-full min-w-0 items-center justify-center rounded-button border px-5 py-3.5 text-center font-black transition duration-300 ease-out ph:min-h-[3.5rem] ph:px-6";

export function HeroCtaRow({ className }: { className?: string }) {
  const scrollToCalculator = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector("#calculator");
    if (!target) return;

    event.preventDefault();
    window.dispatchEvent(new Event("services-wheel:bypass"));
    target.scrollIntoView({ behavior: "auto", block: "start" });
  };

  return (
    <div
      className={cn(
        "hero-cta-row grid w-full min-w-0 max-w-full grid-cols-1 gap-2.5 ph:gap-3",
        className,
      )}
    >
      <DiscussModalTrigger
        size="sm"
        className={cn(
          heroCtaClassName,
          "border-transparent hover:border-hero-fg",
        )}
      >
        Обсудить проект
      </DiscussModalTrigger>
      <Link
        href="#calculator"
        onClick={scrollToCalculator}
        className={cn(
          heroCtaClassName,
          "border-hero-fg bg-transparent text-hero-fg hover:border-hero-fg hover:bg-hero-fg hover:text-hero-bg",
        )}
        data-event="calculator_open"
      >
        Рассчитать проект
      </Link>
    </div>
  );
}
