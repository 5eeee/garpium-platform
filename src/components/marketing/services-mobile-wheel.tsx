"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ServiceWheelDetailModal } from "@/components/marketing/service-wheel-detail-modal";
import { getServiceWheelContent, SERVICE_DETAILS } from "@/lib/service-details";
import { cn } from "@/lib/utils";
import type { ServiceTimelineItem } from "@/components/marketing/services-timeline";

const SCROLL_ARC_RADIUS = 438;
const NUMBERS_ORBIT_RADIUS = 518;
const ARC_CENTER_X = -435;
const ARC_CENTER_Y = 180;
const ARC_ANGLE_START_DEG = -18;
const ARC_ANGLE_END_DEG = 18;

function polarToSvgPoint(
  centerX: number,
  centerY: number,
  radius: number,
  angleDeg: number,
) {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleRad),
    y: centerY + radius * Math.sin(angleRad),
  };
}

function buildArcPath(radius: number) {
  const start = polarToSvgPoint(
    ARC_CENTER_X,
    ARC_CENTER_Y,
    radius,
    ARC_ANGLE_START_DEG,
  );
  const end = polarToSvgPoint(
    ARC_CENTER_X,
    ARC_CENTER_Y,
    radius,
    ARC_ANGLE_END_DEG,
  );

  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${radius} ${radius} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

const SCROLL_ARC_PATH = buildArcPath(SCROLL_ARC_RADIUS);
const NUMBERS_ORBIT_PATH = buildArcPath(NUMBERS_ORBIT_RADIUS);
const ARC_VIEWBOX = "-32 -10 136 380";
const NUMBER_ANGLE_STEP = 44;
const NUMBER_VISIBLE_OFFSET = 5.8;
const NUMBER_FADE_START_OFFSET = 3.4;
const NUMBER_EDGE_FADE_PX = 40;
const DEFAULT_NUMBERS_SHIFT_X = 10;
const DEFAULT_LEFT_FADE_PX = 72;
const NUMBER_Y_CENTER_OFFSET_PX = 0;
const ORBIT_ZERO_INDICES_BEFORE = [-2, -1] as const;
const WHEEL_ORBIT_MS = 1280;
const WHEEL_CONTENT_DELAY_MS = 420;
const WHEEL_TEXT_STAGGER_MS = 140;
const WHEEL_TEXT_RISE_MS = 620;
const WHEEL_CONTENT_DELAY_MOBILE_MS = 160;
const WHEEL_TEXT_STAGGER_MOBILE_MS = 60;
const WHEEL_TEXT_RISE_MOBILE_MS = 340;
const WHEEL_STEP_THRESHOLD = 72;
const WHEEL_STEP_THRESHOLD_TOUCH = 56;
const PIN_SCROLL_LOCK_TOLERANCE_PX = 8;
const PIN_MOMENTUM_LOCK_MS = 900;
const PIN_MOMENTUM_LOCK_TOUCH_MS = 1800;
const PIN_BYPASS_MS = 2200;

type ServicesMobileWheelProps = {
  services: ServiceTimelineItem[];
};

type Point = {
  x: number;
  y: number;
};

type ArcGeometry = {
  pathLength: number;
  anchorLength: number;
  centerPx: Point;
  arcRadiusPx: number;
  orbitRadiusPx: number;
  startAngleRad: number;
  arcSweepRad: number;
  stepLength: number;
  svgUnitPx: number;
  frameWidth: number;
  frameHeight: number;
  numbersShiftX: number;
  edgeFadePx: number;
  leftFadePx: number;
};

type WheelMetrics = {
  point: Point;
  scale: number;
  numberOpacity: number;
  rotationDeg: number;
};

function useIsDesktopWheel() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function clampIndex(index: number, maxIndex: number) {
  return Math.min(maxIndex, Math.max(0, index));
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

function applyOrbitNodeStyles(
  element: HTMLSpanElement,
  metrics: WheelMetrics,
  offset: number,
  options: {
    activeClass?: string;
    lockedClass?: string;
    isActive: boolean;
    isLocked: boolean;
    baseZIndex: number;
  },
) {
  const { activeClass, lockedClass, isActive, isLocked, baseZIndex } = options;

  if (Math.abs(offset) > NUMBER_VISIBLE_OFFSET + 0.2 || metrics.numberOpacity < 0.01) {
    element.style.display = "none";
    return;
  }

  element.style.display = "";
  element.style.left = `${metrics.point.x}px`;
  element.style.top = `${metrics.point.y}px`;
  element.style.transform = `translate3d(-50%, -50%, 0) rotate(${metrics.rotationDeg}deg) scale(${metrics.scale})`;
  element.style.opacity = String(metrics.numberOpacity);
  element.style.zIndex = String(Math.round(baseZIndex - Math.abs(offset) * 10));
  if (activeClass) {
    element.classList.toggle(activeClass, isActive);
  }
  if (lockedClass) {
    element.classList.toggle(lockedClass, isLocked && isActive);
  }
}

function readStickyTopPx() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--marketing-header-offset").trim();
  if (!raw) return 72;

  const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed)) return 72;

  return raw.endsWith("rem") || !raw.endsWith("px") ? parsed * rootSize : parsed;
}

function getPinDocumentTop(pin: HTMLElement) {
  const rect = pin.getBoundingClientRect();
  return rect.top + window.scrollY;
}

function getPinScrollBounds(pin: HTMLElement) {
  const stickyTop = readStickyTopPx();
  const pinTop = getPinDocumentTop(pin);
  const pinHeight = pin.getBoundingClientRect().height;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const scrollStart = pinTop - stickyTop;
  const scrollEnd = pinTop + pinHeight - viewportHeight;
  const scrollable = Math.max(1, scrollEnd - scrollStart);

  return { scrollStart, scrollEnd, scrollable };
}

function isInPinScrollRange(pin: HTMLElement) {
  const { scrollStart, scrollEnd } = getPinScrollBounds(pin);
  const scrollY = window.scrollY;

  return scrollY >= scrollStart - 2 && scrollY <= scrollEnd + 2;
}

function getPinScrollRatio(pin: HTMLElement) {
  const { scrollStart, scrollable } = getPinScrollBounds(pin);
  const scrolled = window.scrollY - scrollStart;
  return Math.min(1, Math.max(0, scrolled / scrollable));
}

function getPinScrollTopForIndex(pin: HTMLElement, index: number, maxIndex: number) {
  const { scrollStart, scrollable } = getPinScrollBounds(pin);
  const ratio = maxIndex > 0 ? index / maxIndex : 0;

  return scrollStart + scrollable * ratio;
}

function getAfterPinScrollTop(pin: HTMLElement) {
  const { scrollEnd } = getPinScrollBounds(pin);
  return scrollEnd + 2;
}

function isPinEngaged(pin: HTMLElement) {
  if (!isInPinScrollRange(pin)) {
    return false;
  }

  const stickyTop = readStickyTopPx();
  const pinRect = pin.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  return pinRect.top <= stickyTop + 2 && pinRect.bottom >= viewportHeight - 2;
}

function getNumberPoint(at: number, geometry: ArcGeometry): Point {
  const t = at / geometry.pathLength;
  const angle = geometry.startAngleRad + t * geometry.arcSweepRad;

  return {
    x: geometry.centerPx.x + Math.cos(angle) * geometry.orbitRadiusPx,
    y: geometry.centerPx.y + Math.sin(angle) * geometry.orbitRadiusPx + NUMBER_Y_CENTER_OFFSET_PX,
  };
}

function smoothFade(value: number, fadeStart: number, fadeEnd: number) {
  if (value >= fadeEnd) return 1;
  if (value <= fadeStart) return 0;
  const t = (value - fadeStart) / (fadeEnd - fadeStart);
  return t * t * (3 - 2 * t);
}

function readWheelCssVar(frame: HTMLElement, name: string, fallback: number) {
  const raw = getComputedStyle(frame).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getEdgeOpacity(point: Point, geometry: ArcGeometry) {
  if (geometry.frameHeight <= 0) {
    return 1;
  }

  const zone = geometry.edgeFadePx;
  const y = point.y;

  return Math.min(
    smoothFade(y, 0, zone),
    smoothFade(geometry.frameHeight - y, 0, zone),
  );
}

function getScrollOpacity(offset: number) {
  const distance = Math.abs(offset);
  const centerBoost = Math.max(0.22, Math.min(1, 1.12 - distance * 0.1));

  if (distance >= NUMBER_VISIBLE_OFFSET) {
    return 0;
  }

  if (distance <= 0.55) {
    return centerBoost;
  }

  if (distance <= NUMBER_FADE_START_OFFSET) {
    return Math.max(0.42, centerBoost);
  }

  const tail = smoothFade(
    NUMBER_VISIBLE_OFFSET - distance,
    0,
    NUMBER_VISIBLE_OFFSET - NUMBER_FADE_START_OFFSET,
  );

  return Math.max(0.18, centerBoost * tail);
}

function getLeftEdgeOpacity(point: Point, geometry: ArcGeometry) {
  const zone = geometry.leftFadePx;
  if (zone <= 0 || geometry.frameWidth <= 0) {
    return 1;
  }

  return smoothFade(point.x, 0, zone);
}

function getNumberRotationDeg(at: number, geometry: ArcGeometry) {
  const t = at / geometry.pathLength;
  const angleRad = geometry.startAngleRad + t * geometry.arcSweepRad;
  const tangentRad = angleRad + Math.PI / 2;
  return (tangentRad * 180) / Math.PI;
}

function getWheelMetrics(offset: number, geometry: ArcGeometry): WheelMetrics {
  const distance = Math.abs(offset);
  const at = geometry.anchorLength + offset * geometry.stepLength;
  const point = getNumberPoint(at, geometry);
  const mappedPoint = {
    x: point.x + geometry.numbersShiftX,
    y: point.y,
  };

  const scale = Math.max(0.52, 1 - distance * 0.07);
  const scrollOpacity = getScrollOpacity(offset);
  const edgeOpacity = getEdgeOpacity(mappedPoint, geometry);
  const leftOpacity = getLeftEdgeOpacity(mappedPoint, geometry);
  const numberOpacity = scrollOpacity * edgeOpacity * leftOpacity;

  return {
    point: mappedPoint,
    scale,
    numberOpacity,
    rotationDeg: getNumberRotationDeg(at, geometry),
  };
}

const CardCopy = memo(function CardCopy({
  children,
  delay = WHEEL_CONTENT_DELAY_MS,
  riseMs = WHEEL_TEXT_RISE_MS,
  className,
}: {
  children: ReactNode;
  delay?: number;
  riseMs?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("services-wheel-card__copy", className)}
      style={
        {
          animationDelay: `${delay}ms`,
          animationDuration: `${riseMs}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
});

type WheelContentProps = {
  service: ServiceTimelineItem;
  isDesktop: boolean;
};

const WheelContent = memo(function WheelContent({
  service,
  isDesktop,
}: WheelContentProps) {
  const content = getServiceWheelContent(service.slug, service.excerpt);
  const mobileBullets = SERVICE_DETAILS[service.slug] ?? [service.excerpt];
  const [doing, working, result] = content.sections;
  const contentDelay = isDesktop ? WHEEL_CONTENT_DELAY_MS : WHEEL_CONTENT_DELAY_MOBILE_MS;
  const textStagger = isDesktop ? WHEEL_TEXT_STAGGER_MS : WHEEL_TEXT_STAGGER_MOBILE_MS;
  const textRiseMs = isDesktop ? WHEEL_TEXT_RISE_MS : WHEEL_TEXT_RISE_MOBILE_MS;

  return (
    <div
      className={cn(
        "services-wheel__content-item",
        "services-wheel__content-item--revealed",
        isDesktop && "services-wheel__content-item--desktop",
        !isDesktop && "services-wheel__content-item--mobile",
      )}
    >
      {isDesktop ? (
        <div className="services-wheel-card-grid">
          <article className="services-wheel-card services-wheel-card--intro">
            <CardCopy delay={contentDelay} riseMs={textRiseMs}>
              <span className="services-wheel-card__number">
                {String(service.sortOrder).padStart(2, "0")}
              </span>
              <h3 className="services-wheel-card__title">{service.title}</h3>
              <p className="services-wheel-card__text">{content.intro}</p>
            </CardCopy>
          </article>

          {doing ? (
            <ServiceInfoCard
              section={doing}
              className="services-wheel-card--doing"
              delay={contentDelay + textStagger}
              riseMs={textRiseMs}
            />
          ) : null}
          {working ? (
            <ServiceInfoCard
              section={working}
              className="services-wheel-card--working"
              delay={contentDelay + textStagger * 2}
              riseMs={textRiseMs}
            />
          ) : null}
          {result ? (
            <ServiceInfoCard
              section={result}
              className="services-wheel-card--result"
              delay={contentDelay + textStagger * 3}
              riseMs={textRiseMs}
            />
          ) : null}
        </div>
      ) : (
        <>
          <article className="services-wheel-card services-wheel-card--mobile">
            <CardCopy delay={contentDelay} riseMs={textRiseMs}>
              <span className="services-wheel-card__number">
                {String(service.sortOrder).padStart(2, "0")}
              </span>
              <h3 className="services-wheel-card__title">{service.title}</h3>
              <p className="services-wheel-card__text">{service.excerpt}</p>
              <ul className="services-wheel__details services-wheel__details--compact">
                {mobileBullets.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardCopy>
          </article>
        </>
      )}
    </div>
  );
});

type ServiceInfoCardProps = {
  section: {
    title: string;
    items: string[];
  };
  className?: string;
  delay?: number;
  riseMs?: number;
};

const ServiceInfoCard = memo(function ServiceInfoCard({
  section,
  className,
  delay = 0,
  riseMs = WHEEL_TEXT_RISE_MS,
}: ServiceInfoCardProps) {
  return (
    <article className={cn("services-wheel-card services-wheel-card--section", className)}>
      <CardCopy delay={delay} riseMs={riseMs}>
        <h4 className="services-wheel-card__section-title">{section.title}</h4>
        <ul className="services-wheel-card__list">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardCopy>
    </article>
  );
});

function WheelPlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M8 6.5V17.5L17.5 12L8 6.5Z" fill="currentColor" />
    </svg>
  );
}

function WheelPauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="7" y="6" width="3.5" height="12" rx="1.2" fill="currentColor" />
      <rect x="13.5" y="6" width="3.5" height="12" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function ServicesMobileWheel({ services }: ServicesMobileWheelProps) {
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const nodeRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const geometryRef = useRef<ArcGeometry | null>(null);
  const activeIndexRef = useRef(0);
  const contentIndexRef = useRef(0);
  const progressRef = useRef(0);
  const motionRafRef = useRef(0);
  const syncProgressFromPinRef = useRef<(() => void) | null>(null);
  const isAnimatingRef = useRef(false);
  const suppressPinSyncRef = useRef(false);
  const pinScrollLockIndexRef = useRef(0);
  const modalOpenRef = useRef(false);
  const bypassPinUntilRef = useRef(0);
  const momentumLockUntilRef = useRef(0);
  const pinReleasedRef = useRef(false);
  const isDesktopRef = useRef(false);
  const wasPinEngagedRef = useRef(false);
  const prevScrollYRef = useRef(0);
  const wheelEnabledRef = useRef(true);
  const pauseAnchorTopRef = useRef<number | null>(null);
  const contentDelayMsRef = useRef(WHEEL_CONTENT_DELAY_MS);
  const [contentIndex, setContentIndex] = useState(0);
  const [modalService, setModalService] = useState<ServiceTimelineItem | null>(null);
  const [isWheelEnabled, setIsWheelEnabled] = useState(true);
  const isDesktop = useIsDesktopWheel();
  const [geometry, setGeometry] = useState<ArcGeometry>({
    pathLength: 180,
    anchorLength: 90,
    centerPx: { x: 0, y: 0 },
    arcRadiusPx: 280,
    orbitRadiusPx: 280,
    startAngleRad: 0,
    arcSweepRad: 0.62,
    stepLength: 120,
    svgUnitPx: 1,
    frameWidth: 0,
    frameHeight: 0,
    numbersShiftX: DEFAULT_NUMBERS_SHIFT_X,
    edgeFadePx: NUMBER_EDGE_FADE_PX,
    leftFadePx: DEFAULT_LEFT_FADE_PX,
  });
  const ordered = [...services].sort((a, b) => a.sortOrder - b.sortOrder);
  const maxIndex = Math.max(ordered.length - 1, 0);
  const itemCount = ordered.length;

  geometryRef.current = geometry;

  useEffect(() => {
    modalOpenRef.current = modalService !== null;
  }, [modalService]);

  useEffect(() => {
    contentDelayMsRef.current = isDesktop ? WHEEL_CONTENT_DELAY_MS : WHEEL_CONTENT_DELAY_MOBILE_MS;
    isDesktopRef.current = isDesktop;
  }, [isDesktop]);

  useEffect(() => {
    wheelEnabledRef.current = isWheelEnabled;
  }, [isWheelEnabled]);

  useLayoutEffect(() => {
    if (isWheelEnabled) {
      pauseAnchorTopRef.current = null;
      return;
    }

    const pin = pinRef.current;
    const anchorTop = pauseAnchorTopRef.current;
    if (!pin || anchorTop === null) return;

    const delta = pin.getBoundingClientRect().top - anchorTop;
    if (Math.abs(delta) > 1) {
      window.scrollTo({ top: window.scrollY + delta, behavior: "auto" });
    }

    pauseAnchorTopRef.current = null;
  }, [isWheelEnabled]);

  const clampPinScrollPosition = useCallback((pin?: HTMLElement) => {
    const targetPin = pin ?? pinRef.current;
    if (!targetPin) return;

    const lockIndex = pinScrollLockIndexRef.current;
    const lockedTop = getPinScrollTopForIndex(targetPin, lockIndex, maxIndex);

    if (Math.abs(window.scrollY - lockedTop) > 1) {
      window.scrollTo({ top: lockedTop, behavior: "auto" });
    }
  }, [maxIndex]);

  const lockPinMomentum = useCallback((duration = PIN_MOMENTUM_LOCK_MS) => {
    const resolvedDuration = isDesktopRef.current ? duration : Math.max(duration, PIN_MOMENTUM_LOCK_TOUCH_MS);
    momentumLockUntilRef.current = performance.now() + resolvedDuration;
  }, []);

  const startPinBypass = useCallback((duration = PIN_BYPASS_MS) => {
    bypassPinUntilRef.current = performance.now() + duration;
    momentumLockUntilRef.current = 0;
    suppressPinSyncRef.current = false;
  }, []);

  const isPinBypassed = useCallback(() => {
    return pinReleasedRef.current || performance.now() < bypassPinUntilRef.current;
  }, []);

  const releasePinScroll = useCallback((direction?: "up" | "down") => {
    pinReleasedRef.current = true;
    bypassPinUntilRef.current = performance.now() + PIN_BYPASS_MS;
    momentumLockUntilRef.current = 0;
    suppressPinSyncRef.current = false;
    isAnimatingRef.current = false;
    wasPinEngagedRef.current = false;
    cancelAnimationFrame(motionRafRef.current);

    const pin = pinRef.current;
    if (!pin || !direction) return;

    const { scrollStart } = getPinScrollBounds(pin);
    window.scrollTo({
      top: direction === "down" ? getAfterPinScrollTop(pin) : scrollStart - 2,
      behavior: "smooth",
    });
  }, []);

  const clearWheelLocks = useCallback(() => {
    pinReleasedRef.current = false;
    bypassPinUntilRef.current = 0;
    momentumLockUntilRef.current = 0;
    suppressPinSyncRef.current = false;
    wasPinEngagedRef.current = false;
    isAnimatingRef.current = false;
    cancelAnimationFrame(motionRafRef.current);
  }, []);

  const disableWheel = useCallback(() => {
    const pin = pinRef.current;
    pauseAnchorTopRef.current = pin?.getBoundingClientRect().top ?? null;
    wheelEnabledRef.current = false;
    clearWheelLocks();
    cancelAnimationFrame(motionRafRef.current);
    setIsWheelEnabled(false);
  }, [clearWheelLocks]);

  const setNodeRef = useCallback((key: string) => (element: HTMLSpanElement | null) => {
    if (element) {
      nodeRefs.current.set(key, element);
      return;
    }

    nodeRefs.current.delete(key);
  }, []);

  const paintWheelProgress = useCallback((value: number, lockedIndex: number) => {
    const geometrySnapshot = geometryRef.current;
    if (!geometrySnapshot) return;

    const progressPath = progressPathRef.current;
    if (progressPath) {
      const ratio = maxIndex > 0 ? clamp(value / maxIndex, 0, 1) : 0;
      progressPath.style.strokeDasharray = `${geometrySnapshot.pathLength}px`;
      progressPath.style.strokeDashoffset = `${geometrySnapshot.pathLength * (1 - ratio)}px`;
    }

    for (const virtualIndex of ORBIT_ZERO_INDICES_BEFORE) {
      const element = nodeRefs.current.get(`zero:${virtualIndex}`);
      if (!element) continue;

      const offset = virtualIndex - value;
      const metrics = getWheelMetrics(offset, geometrySnapshot);
      applyOrbitNodeStyles(element, metrics, offset, {
        isActive: false,
        isLocked: false,
        baseZIndex: 119,
      });
    }

    ordered.forEach((service, index) => {
      const element = nodeRefs.current.get(`num:${service.id}`);
      if (!element) return;

      const offset = index - value;
      const metrics = getWheelMetrics(offset, geometrySnapshot);
      const isActive = Math.abs(offset) < 0.42;
      applyOrbitNodeStyles(element, metrics, offset, {
        activeClass: "services-wheel__number-node--active",
        lockedClass: "services-wheel__number-node--locked",
        isActive,
        isLocked: lockedIndex === index,
        baseZIndex: 120,
      });
    });

    for (const virtualIndex of [maxIndex + 1, maxIndex + 2]) {
      const element = nodeRefs.current.get(`zero:${virtualIndex}`);
      if (!element) continue;

      const offset = virtualIndex - value;
      const metrics = getWheelMetrics(offset, geometrySnapshot);
      applyOrbitNodeStyles(element, metrics, offset, {
        isActive: false,
        isLocked: false,
        baseZIndex: 119,
      });
    }
  }, [maxIndex, ordered]);

  const revealContentAt = useCallback((index: number) => {
    const nextIndex = clampIndex(index, maxIndex);
    const isSameIndex = contentIndexRef.current === nextIndex;

    activeIndexRef.current = nextIndex;
    contentIndexRef.current = nextIndex;

    if (!isSameIndex) {
      setContentIndex(nextIndex);
    }
  }, [maxIndex]);

  const snapToIndex = useCallback((index: number) => {
    const nextIndex = clampIndex(index, maxIndex);
    progressRef.current = nextIndex;
    revealContentAt(nextIndex);
    paintWheelProgress(nextIndex, nextIndex);
  }, [maxIndex, paintWheelProgress, revealContentAt]);

  const enableWheel = useCallback(() => {
    wheelEnabledRef.current = true;
    clearWheelLocks();
    setIsWheelEnabled(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const pin = pinRef.current;
        if (!pin) return;

        const index = clampIndex(activeIndexRef.current, maxIndex);
        pinScrollLockIndexRef.current = index;
        snapToIndex(index);
        window.scrollTo({ top: getPinScrollTopForIndex(pin, index, maxIndex), behavior: "auto" });
        syncProgressFromPinRef.current?.();
      });
    });
  }, [clearWheelLocks, maxIndex, snapToIndex]);

  const handleTouchPinEngage = useCallback((pin: HTMLElement) => {
    if (isDesktopRef.current || pinReleasedRef.current || isPinBypassed()) return;

    const ratio = getPinScrollRatio(pin);
    const enteringFromBelow = ratio > 0.55 || prevScrollYRef.current - window.scrollY > 6;
    const nextIndex = enteringFromBelow
      ? maxIndex
      : clampIndex(Math.round(ratio * maxIndex), maxIndex);

    pinScrollLockIndexRef.current = nextIndex;
    snapToIndex(nextIndex);
    clampPinScrollPosition(pin);
    lockPinMomentum(PIN_MOMENTUM_LOCK_TOUCH_MS);
  }, [clampPinScrollPosition, isPinBypassed, lockPinMomentum, maxIndex, snapToIndex]);

  const finishOrbitAnimation = useCallback(() => {
    isAnimatingRef.current = false;
    suppressPinSyncRef.current = false;
    pinScrollLockIndexRef.current = activeIndexRef.current;
    if (!pinReleasedRef.current && !isPinBypassed()) {
      lockPinMomentum(420);
    }
  }, [isPinBypassed, lockPinMomentum]);

  const cancelOrbitAnimation = useCallback(() => {
    finishOrbitAnimation();
    cancelAnimationFrame(motionRafRef.current);
  }, [finishOrbitAnimation]);

  const animateProgressTo = useCallback((targetIndex: number) => {
    cancelAnimationFrame(motionRafRef.current);

    const target = clampIndex(targetIndex, maxIndex);
    const from = progressRef.current;
    if (Math.abs(from - target) < 0.001) {
      snapToIndex(target);
      return;
    }

    isAnimatingRef.current = true;
    suppressPinSyncRef.current = true;
    const startedAt = performance.now();
    let contentRevealed = false;

    const tick = (now: number) => {
      if (!isAnimatingRef.current) return;

      const elapsed = now - startedAt;
      const t = Math.min(1, elapsed / WHEEL_ORBIT_MS);
      const eased = easeOutCubic(t);
      const value = from + (target - from) * eased;
      progressRef.current = value;
      paintWheelProgress(value, contentIndexRef.current);

      if (!contentRevealed && elapsed >= contentDelayMsRef.current) {
        contentRevealed = true;
        revealContentAt(target);
      }

      if (t < 1) {
        motionRafRef.current = requestAnimationFrame(tick);
        return;
      }

      progressRef.current = target;
      if (!contentRevealed) {
        revealContentAt(target);
      }
      paintWheelProgress(target, contentIndexRef.current);
      finishOrbitAnimation();
    };

    motionRafRef.current = requestAnimationFrame(tick);
  }, [finishOrbitAnimation, maxIndex, paintWheelProgress, revealContentAt, snapToIndex]);

  const runPinStep = useCallback((direction: 1 | -1) => {
    if (!wheelEnabledRef.current || isAnimatingRef.current || modalOpenRef.current || isPinBypassed()) return;

    const pin = pinRef.current;
    if (!pin) return;

    const currentIndex = activeIndexRef.current;
    const nextIndex = clampIndex(currentIndex + direction, maxIndex);

    if (nextIndex === currentIndex) return;

    pinScrollLockIndexRef.current = nextIndex;
    const targetTop = getPinScrollTopForIndex(pin, nextIndex, maxIndex);
    lockPinMomentum();
    animateProgressTo(nextIndex);
    window.scrollTo({ top: targetTop, behavior: "auto" });
  }, [animateProgressTo, isPinBypassed, lockPinMomentum, maxIndex]);

  const syncProgressFromPin = useCallback(() => {
    if (modalOpenRef.current) return;
    if (!wheelEnabledRef.current) {
      wasPinEngagedRef.current = false;
      return;
    }

    const pin = pinRef.current;
    const scrollY = window.scrollY;

    try {
      if (!pin || maxIndex === 0) {
        cancelOrbitAnimation();
        progressRef.current = 0;
        snapToIndex(0);
        return;
      }

      if (pinReleasedRef.current || isPinBypassed()) {
        if (!isInPinScrollRange(pin)) {
          pinReleasedRef.current = false;
          wasPinEngagedRef.current = false;
          const ratio = getPinScrollRatio(pin);
          const index = clampIndex(Math.round(ratio * maxIndex), maxIndex);
          snapToIndex(index);
        }
        return;
      }

      const pinEngaged = isPinEngaged(pin);

      if (!isDesktopRef.current && pinEngaged && !wasPinEngagedRef.current) {
        handleTouchPinEngage(pin);
        wasPinEngagedRef.current = true;
        return;
      }

      wasPinEngagedRef.current = pinEngaged;

      const lockIndex = pinScrollLockIndexRef.current;
      const lockedTop = getPinScrollTopForIndex(pin, lockIndex, maxIndex);
      const shouldClampMomentum =
        performance.now() < momentumLockUntilRef.current || isAnimatingRef.current || suppressPinSyncRef.current;

      if (shouldClampMomentum) {
        if (Math.abs(window.scrollY - lockedTop) > PIN_SCROLL_LOCK_TOLERANCE_PX) {
          lockPinMomentum();
          window.scrollTo({ top: lockedTop, behavior: "auto" });
        }
        return;
      }

      if (pinEngaged) {
        const currentIndex = activeIndexRef.current;
        const expectedTop = getPinScrollTopForIndex(pin, currentIndex, maxIndex);
        const drift = window.scrollY - expectedTop;

        if (Math.abs(drift) > PIN_SCROLL_LOCK_TOLERANCE_PX) {
          if (currentIndex >= maxIndex && drift > 0) {
            releasePinScroll("down");
            return;
          }

          if (currentIndex <= 0 && drift < 0) {
            releasePinScroll("up");
            return;
          }

          const ratio = getPinScrollRatio(pin);
          const scrollIndex = clampIndex(Math.round(ratio * maxIndex), maxIndex);

          if (scrollIndex !== currentIndex) {
            runPinStep(scrollIndex > currentIndex ? 1 : -1);
          } else {
            window.scrollTo({ top: expectedTop, behavior: "auto" });
          }
        }
        return;
      }

      const ratio = getPinScrollRatio(pin);
      const index = clampIndex(Math.round(ratio * maxIndex), maxIndex);
      snapToIndex(index);
    } finally {
      prevScrollYRef.current = scrollY;
    }
  }, [
    cancelOrbitAnimation,
    clampPinScrollPosition,
    handleTouchPinEngage,
    isPinBypassed,
    lockPinMomentum,
    maxIndex,
    releasePinScroll,
    runPinStep,
    snapToIndex,
  ]);

  useEffect(() => {
    syncProgressFromPinRef.current = syncProgressFromPin;
  }, [syncProgressFromPin]);

  const toggleWheelEnabled = useCallback(() => {
    if (isWheelEnabled) {
      disableWheel();
      return;
    }

    enableWheel();
  }, [disableWheel, enableWheel, isWheelEnabled]);

  const measureGeometry = useCallback(() => {
    const path = pathRef.current;
    const frame = frameRef.current;
    if (!path || !frame) return;

    const pathLength = path.getTotalLength();
    const anchorLength = pathLength * 0.5;
    const ctm = path.getScreenCTM();
    const frameRect = frame.getBoundingClientRect();

    if (!ctm) return;

    const mappedCenter = new DOMPoint(ARC_CENTER_X, ARC_CENTER_Y).matrixTransform(ctm);
    const startPoint = path.getPointAtLength(0);
    const endPoint = path.getPointAtLength(pathLength);
    const mappedStart = new DOMPoint(startPoint.x, startPoint.y).matrixTransform(ctm);
    const mappedEnd = new DOMPoint(endPoint.x, endPoint.y).matrixTransform(ctm);

    const centerPx = {
      x: mappedCenter.x - frameRect.left,
      y: mappedCenter.y - frameRect.top,
    };
    const startPx = {
      x: mappedStart.x - frameRect.left,
      y: mappedStart.y - frameRect.top,
    };
    const endPx = {
      x: mappedEnd.x - frameRect.left,
      y: mappedEnd.y - frameRect.top,
    };

    const arcRadiusPx = Math.hypot(startPx.x - centerPx.x, startPx.y - centerPx.y);
    const orbitRadiusPx =
      arcRadiusPx * (NUMBERS_ORBIT_RADIUS / SCROLL_ARC_RADIUS);
    const startAngleRad = Math.atan2(startPx.y - centerPx.y, startPx.x - centerPx.x);
    const endAngleRad = Math.atan2(endPx.y - centerPx.y, endPx.x - centerPx.x);
    const arcSweepRad = endAngleRad - startAngleRad;
    const stepAngleRad = (NUMBER_ANGLE_STEP * Math.PI) / 180;
    const stepLength =
      Math.abs(arcSweepRad) > 0.001
        ? (stepAngleRad / Math.abs(arcSweepRad)) * pathLength
        : pathLength / 5;

    const probeA = new DOMPoint(0, 0).matrixTransform(ctm);
    const probeB = new DOMPoint(1, 0).matrixTransform(ctm);
    const svgUnitPx = Math.hypot(probeB.x - probeA.x, probeB.y - probeA.y) || 1;

    setGeometry({
      pathLength,
      anchorLength,
      centerPx,
      arcRadiusPx,
      orbitRadiusPx,
      startAngleRad,
      arcSweepRad,
      stepLength,
      svgUnitPx,
      frameWidth: frameRect.width,
      frameHeight: frameRect.height,
      numbersShiftX: readWheelCssVar(frame, "--wheel-numbers-shift-x", DEFAULT_NUMBERS_SHIFT_X),
      edgeFadePx: readWheelCssVar(frame, "--wheel-edge-fade-px", NUMBER_EDGE_FADE_PX),
      leftFadePx: readWheelCssVar(frame, "--wheel-left-fade-px", DEFAULT_LEFT_FADE_PX),
    });
  }, []);

  useLayoutEffect(() => {
    if (!isWheelEnabled) return;
    measureGeometry();
  }, [isWheelEnabled, measureGeometry]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const runMeasure = () => measureGeometry();
    runMeasure();

    const raf = requestAnimationFrame(runMeasure);
    const observer = new ResizeObserver(runMeasure);
    observer.observe(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [measureGeometry, ordered.length]);

  useEffect(() => {
    syncProgressFromPin();
  }, [itemCount, syncProgressFromPin]);

  useLayoutEffect(() => {
    paintWheelProgress(progressRef.current, contentIndexRef.current);
  }, [geometry, itemCount, paintWheelProgress]);

  useEffect(() => {
    return () => cancelOrbitAnimation();
  }, [cancelOrbitAnimation]);

  useEffect(() => {
    if (maxIndex === 0) return;

    let rafId = 0;
    const guardScroll = () => {
      if (wheelEnabledRef.current && !isDesktopRef.current && !modalOpenRef.current && !pinReleasedRef.current && !isPinBypassed()) {
        const pin = pinRef.current;
        if (pin && isPinEngaged(pin)) {
          const lockIndex = pinScrollLockIndexRef.current;
          const lockedTop = getPinScrollTopForIndex(pin, lockIndex, maxIndex);
          const shouldClamp =
            performance.now() < momentumLockUntilRef.current ||
            isAnimatingRef.current ||
            suppressPinSyncRef.current;

          if (shouldClamp && Math.abs(window.scrollY - lockedTop) > PIN_SCROLL_LOCK_TOLERANCE_PX) {
            window.scrollTo({ top: lockedTop, behavior: "auto" });
          }
        }
      }
      rafId = requestAnimationFrame(guardScroll);
    };

    rafId = requestAnimationFrame(guardScroll);
    return () => cancelAnimationFrame(rafId);
  }, [clampPinScrollPosition, isPinBypassed, maxIndex]);

  useEffect(() => {
    if (maxIndex === 0) return;

    const onScroll = () => syncProgressFromPin();
    const onResize = () => syncProgressFromPin();

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [maxIndex, syncProgressFromPin]);

  useEffect(() => {
    const onBypass = () => releasePinScroll();

    window.addEventListener("services-wheel:bypass", onBypass);
    return () => window.removeEventListener("services-wheel:bypass", onBypass);
  }, [releasePinScroll]);

  useEffect(() => {
    if (maxIndex === 0) return;

    let wheelAccum = 0;
    let touchAccum = 0;
    let touchLastY: number | null = null;
    let touchStepConsumed = false;
    const getStepThreshold = () => (
      isDesktopRef.current ? WHEEL_STEP_THRESHOLD : WHEEL_STEP_THRESHOLD_TOUCH
    );

    const canLeavePin = (direction: "up" | "down") => {
      const currentIndex = activeIndexRef.current;

      if (direction === "up") {
        return currentIndex <= 0;
      }

      return currentIndex >= maxIndex;
    };

    const leavePin = (direction: "up" | "down") => {
      releasePinScroll(direction);
    };

    const stepToIndex = (direction: 1 | -1) => {
      runPinStep(direction);
    };

    const onWheel = (event: WheelEvent) => {
      if (!wheelEnabledRef.current || modalOpenRef.current || pinReleasedRef.current || isPinBypassed()) return;

      const pin = pinRef.current;
      if (!pin || !isPinEngaged(pin)) {
        wheelAccum = 0;
        return;
      }

      if (event.deltaY < 0 && canLeavePin("up")) {
        event.preventDefault();
        leavePin("up");
        wheelAccum = 0;
        return;
      }

      if (event.deltaY > 0 && canLeavePin("down")) {
        event.preventDefault();
        leavePin("down");
        wheelAccum = 0;
        return;
      }

      event.preventDefault();
      lockPinMomentum();
      wheelAccum += event.deltaY;

      if (Math.abs(wheelAccum) < getStepThreshold()) return;

      const direction = wheelAccum > 0 ? 1 : -1;
      wheelAccum = 0;
      stepToIndex(direction as 1 | -1);
    };

    const onTouchStart = (event: TouchEvent) => {
      if (!wheelEnabledRef.current || modalOpenRef.current || pinReleasedRef.current || isPinBypassed()) return;

      const pin = pinRef.current;
      if (!pin || !isPinEngaged(pin)) {
        touchLastY = null;
        touchAccum = 0;
        return;
      }

      touchLastY = event.touches[0]?.clientY ?? null;
      touchAccum = 0;
      touchStepConsumed = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!wheelEnabledRef.current || modalOpenRef.current || pinReleasedRef.current || isPinBypassed()) return;

      const pin = pinRef.current;
      const touchY = event.touches[0]?.clientY;

      if (!pin || touchY === undefined) return;

      if (!isPinEngaged(pin)) {
        touchLastY = touchY;
        touchAccum = 0;
        return;
      }

      if (touchLastY === null) {
        touchLastY = touchY;
        return;
      }

      const deltaY = touchLastY - touchY;
      touchLastY = touchY;

      if (deltaY < 0 && canLeavePin("up")) {
        event.preventDefault();
        leavePin("up");
        touchAccum = 0;
        return;
      }

      if (deltaY > 0 && canLeavePin("down")) {
        event.preventDefault();
        leavePin("down");
        touchAccum = 0;
        return;
      }

      event.preventDefault();
      lockPinMomentum();
      if (touchStepConsumed) return;

      touchAccum += deltaY;

      if (Math.abs(touchAccum) < getStepThreshold()) return;

      const direction = touchAccum > 0 ? 1 : -1;
      touchAccum = 0;
      touchStepConsumed = true;
      stepToIndex(direction as 1 | -1);
      touchLastY = touchY;
    };

    const onTouchEnd = () => {
      touchLastY = null;
      touchAccum = 0;
      touchStepConsumed = false;

      const pin = pinRef.current;
      if (wheelEnabledRef.current && !isDesktopRef.current && pin && isPinEngaged(pin) && !pinReleasedRef.current && !isPinBypassed()) {
        clampPinScrollPosition(pin);
        lockPinMomentum(PIN_MOMENTUM_LOCK_TOUCH_MS);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [clampPinScrollPosition, isPinBypassed, lockPinMomentum, maxIndex, releasePinScroll, runPinStep]);

  if (!ordered.length) {
    return null;
  }

  const activeService = ordered[contentIndex] ?? ordered[0];

  return (
    <>
      <div
        ref={pinRef}
        className={cn("services-wheel-pin", !isWheelEnabled && "services-wheel-pin--scroll-free")}
        style={{ ["--wheel-item-count" as string]: String(itemCount) }}
      >
        <div className="services-wheel-pin__sticky">
          <div className="services-wheel">
            <div ref={stageRef} className="services-wheel__stage">
              <div className="services-wheel__viewport">
                <div className="services-wheel__frame">
                  <div ref={frameRef} className="services-wheel__rail">
                    <div className="services-wheel__arc-layer services-wheel__arc-layer--numbers" aria-hidden>
                      <svg
                        className="services-wheel__arc services-wheel__arc--numbers"
                        viewBox={ARC_VIEWBOX}
                        preserveAspectRatio="xMinYMid meet"
                      >
                        <path
                          className="services-wheel__arc-track services-wheel__arc-track--numbers"
                          d={NUMBERS_ORBIT_PATH}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="services-wheel__arc-layer services-wheel__arc-layer--scroll" aria-hidden>
                      <svg
                        className="services-wheel__arc services-wheel__arc--scroll"
                        viewBox={ARC_VIEWBOX}
                        preserveAspectRatio="xMinYMid meet"
                      >
                        <path
                          ref={pathRef}
                          className="services-wheel__arc-track"
                          d={SCROLL_ARC_PATH}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                        <path
                          ref={progressPathRef}
                          className="services-wheel__arc-progress"
                          d={SCROLL_ARC_PATH}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="services-wheel__numbers services-wheel__numbers--orbit" aria-hidden>
                      {ORBIT_ZERO_INDICES_BEFORE.map((virtualIndex) => (
                        <span
                          key={`zero-${virtualIndex}`}
                          ref={setNodeRef(`zero:${virtualIndex}`)}
                          className="services-wheel__orbit-zero"
                        >
                          00
                        </span>
                      ))}
                      {ordered.map((service) => (
                        <span
                          key={service.id}
                          ref={setNodeRef(`num:${service.id}`)}
                          className="services-wheel__number-node"
                        >
                          {String(service.sortOrder).padStart(2, "0")}
                        </span>
                      ))}
                      {[maxIndex + 1, maxIndex + 2].map((virtualIndex) => (
                        <span
                          key={`zero-${virtualIndex}`}
                          ref={setNodeRef(`zero:${virtualIndex}`)}
                          className="services-wheel__orbit-zero"
                        >
                          00
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="services-wheel__content" aria-live="polite">
                    <div className="services-wheel__content-stack">
                      {activeService ? (
                        <div className="services-wheel__content-reveal">
                          <WheelContent service={activeService} isDesktop={isDesktop} />
                        </div>
                      ) : null}
                      {activeService ? (
                        <div className="services-wheel__controls">
                          {!isDesktop ? (
                            <button
                              type="button"
                              className="services-wheel__more-btn services-wheel__more-btn--mobile services-wheel__more-btn--static"
                              onClick={(event) => {
                                event.stopPropagation();
                                setModalService(activeService);
                              }}
                            >
                              Подробнее
                            </button>
                          ) : null}
                          <div className="services-wheel__toggle-wrap">
                            <button
                              type="button"
                              className={cn(
                                "services-wheel__toggle-btn",
                                !isWheelEnabled && "services-wheel__toggle-btn--paused",
                              )}
                              aria-pressed={!isWheelEnabled}
                              aria-label={isWheelEnabled ? "Остановить анимацию" : "Включить анимацию"}
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleWheelEnabled();
                              }}
                            >
                              <span className="services-wheel__toggle-icon" aria-hidden>
                                {isWheelEnabled ? <WheelPauseIcon /> : <WheelPlayIcon />}
                              </span>
                            </button>
                            <span className="services-wheel__toggle-hint">
                              {isWheelEnabled ? "Остановить анимацию" : "Анимация остановлена"}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ServiceWheelDetailModal
        open={modalService !== null}
        onClose={() => setModalService(null)}
        title={modalService?.title ?? ""}
        slug={modalService?.slug ?? ""}
        excerpt={modalService?.excerpt ?? ""}
      />
    </>
  );
}
