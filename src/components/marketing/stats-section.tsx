"use client";

import { useEffect, useRef, useState } from "react";
import { parseStatValue } from "@/lib/parse-stat-value";
import type { StatItem } from "@/lib/site-data";
import { mediaMaxWidth, VIEWPORTS } from "@/lib/viewports";

const DESKTOP_MQ = mediaMaxWidth(VIEWPORTS.laptop - 1);
const COUNT_DURATION_MIN_MS = 2000;
const COUNT_DURATION_MAX_MS = 4000;

function getCountDuration(target: number) {
  const normalized = Math.min(1, Math.max(target, 1) / 120);
  return Math.round(
    COUNT_DURATION_MIN_MS +
      (COUNT_DURATION_MAX_MS - COUNT_DURATION_MIN_MS) * normalized,
  );
}

type StatsSectionProps = {
  stats: StatItem[];
};

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useCountUp(
  target: number,
  active: boolean,
  reducedMotion: boolean,
  durationMs: number,
) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (reducedMotion) {
      setValue(target);
      return;
    }

    let frameId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / durationMs, 1);
      setValue(Math.round(target * easeOutCubic(progress)));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    setValue(0);
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [active, durationMs, reducedMotion, target]);

  return value;
}

function StatCard({
  value,
  label,
  animate,
}: {
  value: string;
  label: string;
  animate: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const parsed = parseStatValue(value);
  const reducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!animate) return;

    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [animate]);

  const shouldAnimate =
    animate && parsed.number !== null && Number.isFinite(parsed.number);
  const durationMs = getCountDuration(parsed.number ?? 0);
  const count = useCountUp(
    parsed.number ?? 0,
    inView && shouldAnimate,
    reducedMotion,
    durationMs,
  );

  const displayValue = shouldAnimate
    ? `${parsed.prefix}${count}${parsed.suffix}`
    : parsed.display;

  return (
    <div
      ref={cardRef}
      className="stats-card rounded-card border-2 border-white bg-transparent p-5"
    >
      <p className="stats-card__value text-heading font-black text-accent tabular-nums">{displayValue}</p>
      <p className="mt-1 text-small-fluid text-muted-foreground">{label}</p>
    </div>
  );
}

export function StatsSection({ stats }: StatsSectionProps) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_MQ);
    const update = () => setAnimate(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (stats.length === 0) return null;

  return (
      <section className="container-garpium py-6">
      <div className="stats-shell relative grid grid-cols-2 gap-3 rounded-section border-2 border-white bg-background p-4 lg:grid-cols-4">
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--1 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--2 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--3 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--4 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--5 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--6 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--7 pointer-events-none absolute rounded-full bg-accent"
        />
        <span
          aria-hidden
          className="stats-shell__dot stats-shell__dot--8 pointer-events-none absolute rounded-full bg-accent"
        />
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            value={stat.value}
            label={stat.label}
            animate={animate}
          />
        ))}
      </div>
    </section>
  );
}
