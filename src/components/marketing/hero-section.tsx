"use client";

import { useEffect, useState } from "react";
import { HeroCtaRow } from "@/components/marketing/hero-bottom-block";
import { HeroLogoVisual } from "@/components/marketing/hero-logo-visual";
import { HeroSubtitle } from "@/components/marketing/hero-subtitle";
import { TypewriterText } from "@/components/marketing/typewriter-text";

type HeroSectionProps = {
  heroSubtitle: string;
};

function useHeroMediaVisible(minWidth = 800) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${minWidth}px)`);
    const update = () => setVisible(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [minWidth]);

  return visible;
}

export function HeroSection({ heroSubtitle }: HeroSectionProps) {
  const showMedia = useHeroMediaVisible();
  return (
    <div className="hero-layout">
      <div className="hero-layout__top space-y-2.5 ph:space-y-3 lap:space-y-5">
        <p className="hero-layout__badge w-fit max-w-full rounded-button bg-accent px-3 py-1.5 text-small-fluid font-bold text-accent-foreground ph:px-4 ph:py-2">
          Digital studio + CMS/CRM
        </p>
        <TypewriterText
          className="min-w-0 max-w-full break-words text-hero-display font-black tracking-tight"
        />
      </div>

      <div className="hero-layout__foot">
        <HeroSubtitle text={heroSubtitle} className="hero-layout__subtitle" />
        <div className="hero-layout__actions">
          <HeroCtaRow />
        </div>
      </div>

      {showMedia ? (
        <div className="hero-layout__media">
          <HeroLogoVisual />
        </div>
      ) : null}
    </div>
  );
}
