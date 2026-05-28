"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { LeadForm } from "@/components/marketing/lead-form";
import { SectionHeader } from "@/components/marketing/section-header";
import {
  useAnimatedNumber,
  usePrefersReducedMotion,
} from "@/lib/use-animated-number";
import {
  DESCRIPTION_MAX_LENGTH,
  sanitizeDescription,
} from "@/lib/form-fields";
import { cn } from "@/lib/utils";

function isDesktopCalcLayout() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 64rem)").matches;
}

function resizeProjectTextarea(textarea: HTMLTextAreaElement | null) {
  if (!textarea) return;

  if (!isDesktopCalcLayout()) {
    textarea.style.height = "";
    textarea.style.overflowY = "";
    return;
  }

  textarea.style.height = "auto";
  const maxHeight = Number.parseFloat(getComputedStyle(textarea).maxHeight);
  const cappedMax = Number.isFinite(maxHeight)
    ? maxHeight
    : textarea.scrollHeight;
  const nextHeight = Math.min(textarea.scrollHeight, cappedMax);

  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY =
    textarea.scrollHeight > cappedMax ? "auto" : "hidden";
}

type CalculatorConfigView = {
  basePrices: Record<string, number>;
  multipliers: {
    design: Record<string, number>;
    content: Record<string, number>;
    pages: { min: number; max: number | null; value: number }[];
  };
  addons: Record<string, number>;
  roundingStep: number;
  rangePercent: number;
};

const projectTypes = [
  { value: "landing", label: "Лендинг", hint: "Одна страница под заявки" },
  { value: "corporate", label: "Сайт компании", hint: "Услуги, кейсы, контакты" },
  { value: "ecommerce", label: "Интернет-магазин", hint: "Каталог и заказы" },
  { value: "webapp", label: "Веб-сервис", hint: "Логика, кабинет, API" },
] as const;

const scaleOptions = [
  { value: "start", label: "Старт", hint: "до 5 экранов", pages: 5 },
  { value: "standard", label: "Стандарт", hint: "6–15 экранов", pages: 12 },
  { value: "extended", label: "Больше", hint: "16+ экранов", pages: 24 },
] as const;

const timelineOptions = [
  { value: "flexible", label: "Без спешки", hint: "2–6 недель" },
  { value: "month", label: "В этом месяце", hint: "Приоритет в очереди" },
  { value: "urgent", label: "Срочно", hint: "Обсудим сроки" },
] as const;

const featureOptions = [
  { value: "crm", label: "CRM и заявки" },
  { value: "payment", label: "Онлайн-оплата" },
  { value: "blog", label: "Блог / новости" },
  { value: "cabinet", label: "Личный кабинет" },
  { value: "api", label: "Интеграции" },
  { value: "multilingual", label: "Несколько языков" },
] as const;

const PRICE_CAP = 210_000;

function formatRub(value: number) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}

function CalcPriceValue({ value }: { value: number }) {
  return <span className="calc-card__price-num">{formatRub(value)}</span>;
}

function CalcOrientir({
  projectLabel,
  scaleLabel,
  timelineLabel,
  min,
  max,
  weeksMin,
  weeksMax,
}: {
  projectLabel: string;
  scaleLabel: string;
  timelineLabel: string;
  min: number;
  max: number;
  weeksMin: number;
  weeksMax: number;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const animatedMin = useAnimatedNumber(min, reducedMotion);
  const animatedMax = useAnimatedNumber(max, reducedMotion);

  return (
    <div className="calc-card calc-card--orientir">
      <div className="calc-card__main">
        <p className="calc-card__type">{projectLabel}</p>
        <p className="calc-card__price" aria-live="polite" aria-atomic="true">
          <span className="calc-card__price-line">
            от <CalcPriceValue value={animatedMin} />
            <span className="calc-card__price-sep"> — </span>
            <CalcPriceValue value={animatedMax} />
          </span>
        </p>
        <ul className="calc-card__meta">
          <li className="calc-card__meta-item">
            <span className="calc-card__meta-label">Масштаб</span>
            <span className="calc-card__meta-value">{scaleLabel}</span>
          </li>
          <li className="calc-card__meta-item">
            <span className="calc-card__meta-label">Срок</span>
            <span className="calc-card__meta-value">
              {String(weeksMin).padStart(2, "0")}–
              {String(weeksMax).padStart(2, "0")} нед
            </span>
          </li>
          <li className="calc-card__meta-item">
            <span className="calc-card__meta-label">Запуск</span>
            <span className="calc-card__meta-value">{timelineLabel}</span>
          </li>
        </ul>
      </div>
      <p className="calc-card__note">
        Точную смету и план работ согласуем на брифе.
      </p>
    </div>
  );
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

function applyPriceCap(min: number, max: number, cap: number, step: number) {
  const cappedMax = roundTo(Math.min(max, cap), step);
  const cappedMin = roundTo(Math.min(min, cappedMax), step);
  return [cappedMin, cappedMax] as const;
}

function estimateWeeks(projectType: string, scale: string, featuresCount: number) {
  const base: Record<string, [number, number]> = {
    landing: [1, 2],
    corporate: [2, 4],
    ecommerce: [4, 6],
    webapp: [4, 8],
  };
  const scaleBump: Record<string, number> = {
    start: 0,
    standard: 0,
    extended: 1,
  };
  const [min, max] = base[projectType] ?? [2, 4];
  const bump = (scaleBump[scale] ?? 0) + (featuresCount >= 3 ? 1 : 0);
  const weeksMin = min + bump;
  const weeksMax = Math.min(max + bump, 10);
  return [weeksMin, Math.max(weeksMax, weeksMin)] as const;
}

function preventMouseFocus(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

type CalcLayerProps = {
  index: string;
  title: string;
  hint?: string;
  children: ReactNode;
};

function CalcLayer({
  index,
  title,
  hint,
  children,
  compactHint,
  className,
}: CalcLayerProps & { compactHint?: boolean; className?: string }) {
  return (
    <article className={cn("calc-layer", className)}>
      <div className="calc-layer__head">
        <span className="calc-layer__index">{index}</span>
        <div className="min-w-0">
          <h3 className="calc-layer__title">{title}</h3>
          {hint ? (
            <p
              className={cn(
                "calc-layer__hint",
                compactHint && "calc-layer__hint--desktop-hidden",
              )}
            >
              {hint}
            </p>
          ) : null}
        </div>
      </div>
      <div className="calc-layer__body">{children}</div>
    </article>
  );
}

type OptionButtonProps = {
  active: boolean;
  label: string;
  hint?: string;
  onClick: () => void;
  className?: string;
};

function OptionButton({
  active,
  label,
  hint,
  onClick,
  className,
}: OptionButtonProps) {
  return (
    <button
      type="button"
      onMouseDown={preventMouseFocus}
      onClick={onClick}
      aria-pressed={active}
      className={cn("calc-option", active && "calc-option--active", className)}
    >
      <span className="calc-option__label">{label}</span>
      {hint ? <span className="calc-option__hint">{hint}</span> : null}
    </button>
  );
}

export function Calculator({
  config,
  responseHours,
}: {
  config: CalculatorConfigView;
  responseHours: number;
}) {
  const [projectType, setProjectType] = useState("corporate");
  const [scale, setScale] = useState<(typeof scaleOptions)[number]["value"]>(
    "standard",
  );
  const [timeline, setTimeline] =
    useState<(typeof timelineOptions)[number]["value"]>("flexible");
  const [features, setFeatures] = useState<string[]>(["crm"]);
  const [projectDescription, setProjectDescription] = useState("");
  const projectDescriptionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    resizeProjectTextarea(projectDescriptionRef.current);
  }, [projectDescription]);

  useEffect(() => {
    function handleResize() {
      resizeProjectTextarea(projectDescriptionRef.current);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pages =
    scaleOptions.find((item) => item.value === scale)?.pages ?? 12;

  const result = useMemo(() => {
    const basePrice = config.basePrices[projectType] ?? 0;
    const pagesMultiplier =
      config.multipliers.pages.find(
        (range) => pages >= range.min && (range.max === null || pages <= range.max),
      )?.value ?? 1;
    const addonsSum = features.reduce(
      (sum, feature) => sum + (config.addons[feature] ?? 0),
      0,
    );
    const exact = basePrice * pagesMultiplier + addonsSum;
    const rounded = roundTo(exact, config.roundingStep);
    const delta = config.rangePercent / 100;
    const rawMin = roundTo(rounded * (1 - delta), config.roundingStep);
    const rawMax = roundTo(rounded * (1 + delta), config.roundingStep);
    const [min, max] = applyPriceCap(
      rawMin,
      rawMax,
      PRICE_CAP,
      config.roundingStep,
    );
    const [weeksMin, weeksMax] = estimateWeeks(
      projectType,
      scale,
      features.length,
    );

    return {
      projectType,
      scale,
      timeline,
      features,
      pages,
      min,
      max,
      weeksMin,
      weeksMax,
    };
  }, [config, features, pages, projectType, scale, timeline]);

  function toggleFeature(feature: string) {
    setFeatures((current) =>
      current.includes(feature)
        ? current.filter((item) => item !== feature)
        : [...current, feature],
    );
  }

  const projectLabel =
    projectTypes.find((item) => item.value === projectType)?.label ??
    projectType;
  const scaleLabel =
    scaleOptions.find((item) => item.value === scale)?.label ?? scale;
  const timelineLabel =
    timelineOptions.find((item) => item.value === timeline)?.label ??
    timeline;

  return (
    <section
      id="calculator"
      className="home-section home-section--calc container-garpium scroll-mt-28"
    >
      <div className="calc-shell p-3 ph:p-4 tab:p-4">
        <SectionHeader
          className="calc-section-header"
          kicker="Заявка"
          title="Параметры проекта"
          description="Выберите формат, масштаб и срок. Ориентир по цене обновится сразу."
        />

        <div className="calc-layout">
          <div className="calc-layers">
            <CalcLayer
              index="01"
              title="Формат"
              hint="Выберите тип проекта"
              compactHint
            >
              <div className="calc-options calc-options--grid-2">
                {projectTypes.map((item) => (
                  <OptionButton
                    key={item.value}
                    active={projectType === item.value}
                    label={item.label}
                    hint={item.hint}
                    onClick={() => setProjectType(item.value)}
                    className="calc-option--dense"
                  />
                ))}
              </div>
            </CalcLayer>

            <CalcLayer
              index="02"
              title="Масштаб"
              hint="Примерный объём страниц"
              compactHint
            >
              <div className="calc-options calc-options--grid-3">
                {scaleOptions.map((item) => (
                  <OptionButton
                    key={item.value}
                    active={scale === item.value}
                    label={item.label}
                    hint={item.hint}
                    onClick={() => setScale(item.value)}
                    className="calc-option--dense"
                  />
                ))}
              </div>
            </CalcLayer>

            <CalcLayer
              index="03"
              title="Срок"
              hint="Поможет спланировать очередь"
              compactHint
            >
              <div className="calc-options calc-options--grid-3">
                {timelineOptions.map((item) => (
                  <OptionButton
                    key={item.value}
                    active={timeline === item.value}
                    label={item.label}
                    hint={item.hint}
                    onClick={() => setTimeline(item.value)}
                    className="calc-option--dense"
                  />
                ))}
              </div>
            </CalcLayer>

            <CalcLayer
              index="04"
              title="Опции"
              hint="Необязательно"
              compactHint
            >
              <div className="calc-options calc-options--grid-3 calc-options--features">
                {featureOptions.map((item) => (
                  <OptionButton
                    key={item.value}
                    active={features.includes(item.value)}
                    label={item.label}
                    onClick={() => toggleFeature(item.value)}
                    className="calc-option--dense calc-option--chip"
                  />
                ))}
              </div>
            </CalcLayer>

            <CalcLayer
              index="05"
              title="О проекте"
              hint="Кратко опишите задачу"
              compactHint
              className="calc-layer--wide"
            >
              <div className="calc-project-field-wrap">
                <label className="calc-project-field">
                  <span className="sr-only">О проекте</span>
                  <textarea
                    ref={projectDescriptionRef}
                    className="calc-project-field__input"
                    placeholder="Кратко: чем занимаетесь, что нужно сделать"
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    value={projectDescription}
                    onChange={(event) =>
                      setProjectDescription(
                        sanitizeDescription(event.target.value),
                      )
                    }
                  />
                </label>
                <p
                  className={cn(
                    "calc-project-field__counter",
                    DESCRIPTION_MAX_LENGTH - projectDescription.length <= 100 &&
                      "calc-project-field__counter--warn",
                  )}
                  aria-live="polite"
                >
                  Осталось{" "}
                  {DESCRIPTION_MAX_LENGTH - projectDescription.length} из{" "}
                  {DESCRIPTION_MAX_LENGTH}
                </p>
              </div>
            </CalcLayer>

            <div className="calc-orientir-wrap calc-orientir-wrap--mobile">
              <CalcOrientir
                projectLabel={projectLabel}
                scaleLabel={scaleLabel}
                timelineLabel={timelineLabel}
                min={result.min}
                max={result.max}
                weeksMin={result.weeksMin}
                weeksMax={result.weeksMax}
              />
            </div>
          </div>

          <aside className="calc-aside calc-aside--desktop">
            <CalcOrientir
              projectLabel={projectLabel}
              scaleLabel={scaleLabel}
              timelineLabel={timelineLabel}
              min={result.min}
              max={result.max}
              weeksMin={result.weeksMin}
              weeksMax={result.weeksMax}
            />
          </aside>

          <div className="calc-form-bar">
            <div className="calc-form-bar__banner" role="note">
              <p className="calc-form-bar__banner-text">
                Оставьте контакты — пришлём расчёт за {responseHours} ч.
              </p>
            </div>
            <LeadForm
              source="calculator"
              compact
              minimal
              responseHours={responseHours}
              calculator={result}
              externalDescription={projectDescription}
              onSuccess={() => setProjectDescription("")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
