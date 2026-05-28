"use client";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ServiceWheelDetailBody } from "@/components/marketing/service-wheel-detail-body";
import { ServiceWheelDetailModal } from "@/components/marketing/service-wheel-detail-modal";
import { SERVICE_DETAILS } from "@/lib/service-details";
import { cn } from "@/lib/utils";
import type { ServiceTimelineItem } from "@/components/marketing/services-timeline";

const ARC_RADIUS = 455;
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

const ARC_START = polarToSvgPoint(
  ARC_CENTER_X,
  ARC_CENTER_Y,
  ARC_RADIUS,
  ARC_ANGLE_START_DEG,
);
const ARC_END = polarToSvgPoint(
  ARC_CENTER_X,
  ARC_CENTER_Y,
  ARC_RADIUS,
  ARC_ANGLE_END_DEG,
);
const ARC_PATH = `M ${ARC_START.x.toFixed(1)} ${ARC_START.y.toFixed(1)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${ARC_END.x.toFixed(1)} ${ARC_END.y.toFixed(1)}`;
const ARC_VIEWBOX = "-12 0 96 360";
const NUMBER_ANGLE_STEP = 58;
const DEFAULT_ORBIT_EXTRA_PX = 0;
const NUMBER_VISIBLE_OFFSET = 4.6;
const NUMBER_FADE_START_OFFSET = 2.4;
const NUMBER_EDGE_FADE_PX = 52;
const DEFAULT_NUMBERS_SHIFT_X = 0;
const DEFAULT_LEFT_FADE_PX = 88;
const NUMBER_Y_CENTER_OFFSET_PX = 0;
const ORBIT_ZERO_INDICES_BEFORE = [-2, -1] as const;
const DESKTOP_PROGRESS_LERP = 0.22;
const DESKTOP_WHEEL_THRESHOLD = 32;
const DESKTOP_WHEEL_COOLDOWN_MS = 380;
const MOBILE_SNAP_DELAY_MS = 100;
const MOBILE_ARC_FILL_MS = 100;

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
  const base = Math.max(0, Math.min(1, 1.04 - distance * 0.15));

  if (distance <= NUMBER_FADE_START_OFFSET) {
    return base;
  }

  if (distance >= NUMBER_VISIBLE_OFFSET) {
    return 0;
  }

  const tail = smoothFade(
    NUMBER_VISIBLE_OFFSET - distance,
    0,
    NUMBER_VISIBLE_OFFSET - NUMBER_FADE_START_OFFSET,
  );

  return base * tail;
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

  const scale = Math.max(0.48, 1 - distance * 0.08);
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

function getItemMotion(offset: number) {
  const distance = Math.abs(offset);
  const opacity = Math.max(0, Math.min(1, 1 - distance * 1.35));
  const translateY = offset * 22;

  return { opacity, translateY, isVisible: distance <= 1.05 && opacity > 0.04 };
}

function clampIndex(index: number, maxIndex: number) {
  return Math.min(maxIndex, Math.max(0, index));
}

const WheelOrbitZero = memo(function WheelOrbitZero({
  virtualIndex,
  progress,
  geometry,
}: {
  virtualIndex: number;
  progress: number;
  geometry: ArcGeometry;
}) {
  const offset = virtualIndex - progress;
  const metrics = getWheelMetrics(offset, geometry);

  if (Math.abs(offset) > NUMBER_VISIBLE_OFFSET + 0.15 || metrics.numberOpacity < 0.015) {
    return null;
  }

  return (
    <span
      className="services-wheel__orbit-zero"
      style={
        {
          left: `${metrics.point.x}px`,
          top: `${metrics.point.y}px`,
          transform: `translate(-50%, -50%) rotate(${metrics.rotationDeg}deg) scale(${metrics.scale})`,
          opacity: metrics.numberOpacity,
          zIndex: Math.round(119 - Math.abs(offset) * 10),
        } as CSSProperties
      }
    >
      00
    </span>
  );
});

type WheelNumberProps = {
  sortOrder: number;
  index: number;
  progress: number;
  geometry: ArcGeometry;
};

const WheelNumber = memo(function WheelNumber({
  sortOrder,
  index,
  progress,
  geometry,
}: WheelNumberProps) {
  const offset = index - progress;
  const metrics = getWheelMetrics(offset, geometry);
  const isActive = Math.abs(offset) < 0.35;

  if (Math.abs(offset) > NUMBER_VISIBLE_OFFSET + 0.15 || metrics.numberOpacity < 0.015) {
    return null;
  }

  return (
    <span
      className={cn(
        "services-wheel__number-node",
        isActive && "services-wheel__number-node--active",
      )}
      style={
        {
          left: `${metrics.point.x}px`,
          top: `${metrics.point.y}px`,
          transform: `translate(-50%, -50%) rotate(${metrics.rotationDeg}deg) scale(${metrics.scale})`,
          opacity: metrics.numberOpacity,
          zIndex: Math.round(120 - Math.abs(offset) * 10),
        } as CSSProperties
      }
    >
      {String(sortOrder).padStart(2, "0")}
    </span>
  );
});

type WheelContentProps = {
  service: ServiceTimelineItem;
  index: number;
  progress: number;
  onOpenDetails: (service: ServiceTimelineItem) => void;
};

const WheelMobileContent = memo(function WheelMobileContent({
  service,
  index,
  progress,
  onOpenDetails,
}: WheelContentProps) {
  const offset = index - progress;
  const motion = getItemMotion(offset);
  const bullets = SERVICE_DETAILS[service.slug] ?? [service.excerpt];

  if (!motion.isVisible) {
    return null;
  }

  return (
    <div
      className={cn(
        "services-wheel__content-item",
        Math.abs(offset) < 0.35 && "services-wheel__content-item--active",
      )}
      style={
        {
          opacity: motion.opacity,
          transform: `translateY(${motion.translateY}px)`,
          zIndex: Math.round(120 - Math.abs(offset) * 20),
        } as CSSProperties
      }
      aria-hidden={Math.abs(offset) > 0.4}
    >
      <h3 className="services-wheel__title">{service.title}</h3>
      <p className="services-wheel__content-excerpt">{service.excerpt}</p>
      <ul className="services-wheel__details services-wheel__details--compact">
        {bullets.slice(0, 3).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button
        type="button"
        className="services-wheel__more-btn"
        onClick={(event) => {
          event.stopPropagation();
          onOpenDetails(service);
        }}
      >
        Подробнее
      </button>
    </div>
  );
});

const WheelDesktopPanel = memo(function WheelDesktopPanel({
  service,
}: {
  service: ServiceTimelineItem;
}) {
  return (
    <div className="services-wheel__content-panel services-wheel__content-panel--desktop">
      <h3 className="services-wheel__title">{service.title}</h3>
      <ServiceWheelDetailBody
        slug={service.slug}
        excerpt={service.excerpt}
        layout="inline"
        className="services-wheel-detail services-wheel-detail--inline"
      />
    </div>
  );
});

export function ServicesMobileWheel({ services }: ServicesMobileWheelProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const targetProgressRef = useRef(0);
  const progressRef = useRef(0);
  const smoothRafRef = useRef(0);
  const desktopSnapIndexRef = useRef(0);
  const desktopWheelAccumRef = useRef(0);
  const desktopWheelLockedRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [desktopIndex, setDesktopIndex] = useState(0);
  const [modalService, setModalService] = useState<ServiceTimelineItem | null>(null);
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

  const applyProgress = useCallback((value: number, immediate: boolean) => {
    targetProgressRef.current = value;
    if (immediate) {
      progressRef.current = value;
      setProgress(value);
    }
  }, []);

  const scrollToSnapIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const scroller = scrollerRef.current;
      if (!scroller) return;

      const page = scroller.clientHeight;
      if (page <= 0) return;

      scroller.scrollTo({ top: index * page, behavior });
    },
    [],
  );

  const snapDesktopTo = useCallback(
    (index: number) => {
      const next = clampIndex(index, maxIndex);
      desktopSnapIndexRef.current = next;
      targetProgressRef.current = next;
      setDesktopIndex(next);

      const scroller = scrollerRef.current;
      const page = scroller?.clientHeight ?? 0;
      if (scroller && page > 0) {
        scroller.scrollTop = next * page;
      }
    },
    [maxIndex],
  );

  const syncProgressFromScroll = useCallback(
    (immediate = false) => {
      const scroller = scrollerRef.current;
      if (!scroller || maxIndex === 0) {
        applyProgress(0, immediate);
        return;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const ratio = maxScroll > 0 ? scroller.scrollTop / maxScroll : 0;
      applyProgress(ratio * maxIndex, immediate);
    },
    [applyProgress, maxIndex],
  );

  const syncProgressFromViewport = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || maxIndex === 0) return;

    const rect = stage.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const start = viewportHeight * 0.78;
    const end = -rect.height * 0.28;
    const ratio = (start - rect.top) / Math.max(1, start - end);

    applyProgress(clampIndex(Math.round(ratio * maxIndex), maxIndex), true);
  }, [applyProgress, maxIndex]);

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
    const orbitExtraPx = readWheelCssVar(frame, "--wheel-orbit-extra-px", DEFAULT_ORBIT_EXTRA_PX);
    const orbitRadiusPx = arcRadiusPx + orbitExtraPx;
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
    desktopSnapIndexRef.current = 0;
    desktopWheelAccumRef.current = 0;
    desktopWheelLockedRef.current = false;
    setDesktopIndex(0);
    syncProgressFromScroll(true);
    scrollToSnapIndex(0, "auto");
  }, [isDesktop, ordered.length, scrollToSnapIndex, syncProgressFromScroll]);

  useEffect(() => {
    if (!isDesktop) return;

    let running = true;

    const tick = () => {
      if (!running) return;

      const target = targetProgressRef.current;
      const current = progressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0008) {
        const next = current + diff * DESKTOP_PROGRESS_LERP;
        progressRef.current = next;
        setProgress(next);
      } else if (current !== target) {
        progressRef.current = target;
        setProgress(target);
      }

      smoothRafRef.current = requestAnimationFrame(tick);
    };

    smoothRafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(smoothRafRef.current);
    };
  }, [isDesktop]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || maxIndex === 0) return;

    let snapTimeout = 0;

    const snapToNearest = () => {
      const page = scroller.clientHeight;
      if (page <= 0) return;

      const nearest = clampIndex(Math.round(scroller.scrollTop / page), maxIndex);
      const targetTop = nearest * page;

      if (Math.abs(scroller.scrollTop - targetTop) > 1) {
        scroller.scrollTop = targetTop;
      }
    };

    const onScroll = () => {
      if (isDesktop) return;

      syncProgressFromScroll(true);
      window.clearTimeout(snapTimeout);
      snapTimeout = window.setTimeout(snapToNearest, MOBILE_SNAP_DELAY_MS);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.clearTimeout(snapTimeout);
    };
  }, [isDesktop, maxIndex, syncProgressFromScroll]);

  useEffect(() => {
    if (isDesktop || maxIndex === 0) return;

    const onPageScroll = () => syncProgressFromViewport();
    onPageScroll();

    window.addEventListener("scroll", onPageScroll, { passive: true });
    window.addEventListener("resize", onPageScroll);

    return () => {
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", onPageScroll);
    };
  }, [isDesktop, maxIndex, syncProgressFromViewport]);

  useEffect(() => {
    const stage = stageRef.current;
    const scroller = scrollerRef.current;
    if (!stage || !scroller || maxIndex === 0) return;

    let touchStartY = 0;
    let isTouching = false;

    const isMoreButton = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest(".services-wheel__more-btn"));

    const onWheel = (event: WheelEvent) => {
      if (!isDesktop) return;

      event.preventDefault();
      event.stopPropagation();

      if (desktopWheelLockedRef.current) return;

      desktopWheelAccumRef.current += event.deltaY;

      if (Math.abs(desktopWheelAccumRef.current) < DESKTOP_WHEEL_THRESHOLD) {
        return;
      }

      const direction = desktopWheelAccumRef.current > 0 ? 1 : -1;
      desktopWheelAccumRef.current = 0;

      const next = clampIndex(desktopSnapIndexRef.current + direction, maxIndex);
      if (next === desktopSnapIndexRef.current) return;

      desktopWheelLockedRef.current = true;
      window.setTimeout(() => {
        desktopWheelLockedRef.current = false;
      }, DESKTOP_WHEEL_COOLDOWN_MS);

      snapDesktopTo(next);
    };

    const onTouchStart = (event: TouchEvent) => {
      if (isDesktop || isMoreButton(event.target)) return;
      isTouching = true;
      touchStartY = event.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (isDesktop || !isTouching || isMoreButton(event.target)) return;

      const clientY = event.touches[0]?.clientY;
      if (clientY === undefined) return;

      const delta = touchStartY - clientY;
      touchStartY = clientY;

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      scroller.scrollTop = Math.min(maxScroll, Math.max(0, scroller.scrollTop + delta));
    };

    const onTouchEnd = () => {
      isTouching = false;
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });
    stage.addEventListener("touchend", onTouchEnd);
    stage.addEventListener("touchcancel", onTouchEnd);

    return () => {
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      stage.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isDesktop, maxIndex, snapDesktopTo]);

  if (!ordered.length) {
    return null;
  }

  const activeIndex = isDesktop ? desktopIndex : clampIndex(Math.round(progress), maxIndex);
  const activeService = ordered[activeIndex] ?? ordered[0];

  const revealProgress = maxIndex > 0 ? progress / maxIndex : 1;
  const arcOffset = geometry.pathLength * (1 - revealProgress);

  return (
    <>
      <div className="services-wheel">
        <div ref={stageRef} className="services-wheel__stage">
          <div
            ref={scrollerRef}
            className={cn(
              "services-wheel__scroller",
              isDesktop ? "services-wheel__scroller--desktop" : "services-wheel__scroller--mobile",
            )}
            aria-label="Листайте направления"
          >
            {ordered.map((service) => (
              <div key={service.id} className="services-wheel__snap" />
            ))}
          </div>

          <div className="services-wheel__viewport">
            <div className="services-wheel__frame">
              <div ref={frameRef} className="services-wheel__rail">
                <div className="services-wheel__arc-layer" aria-hidden>
                  <svg
                    className="services-wheel__arc"
                    viewBox={ARC_VIEWBOX}
                    preserveAspectRatio="xMinYMid meet"
                  >
                    <path
                      className="services-wheel__arc-track"
                      d={ARC_PATH}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />
                    <path
                      ref={pathRef}
                      className={cn(
                        "services-wheel__arc-reveal",
                        !isDesktop && "services-wheel__arc-reveal--mobile",
                      )}
                      d={ARC_PATH}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      pathLength={geometry.pathLength}
                      style={
                        {
                          strokeDasharray: geometry.pathLength,
                          strokeDashoffset: arcOffset,
                          ["--wheel-arc-fill-ms" as string]: `${MOBILE_ARC_FILL_MS}ms`,
                        } as CSSProperties
                      }
                    />
                  </svg>
                </div>

                <div className="services-wheel__numbers" aria-hidden>
                  {ORBIT_ZERO_INDICES_BEFORE.map((virtualIndex) => (
                    <WheelOrbitZero
                      key={`zero-${virtualIndex}`}
                      virtualIndex={virtualIndex}
                      progress={progress}
                      geometry={geometry}
                    />
                  ))}
                  {ordered.map((service, index) => (
                    <WheelNumber
                      key={service.id}
                      sortOrder={service.sortOrder}
                      index={index}
                      progress={progress}
                      geometry={geometry}
                    />
                  ))}
                  {[maxIndex + 1, maxIndex + 2].map((virtualIndex) => (
                    <WheelOrbitZero
                      key={`zero-${virtualIndex}`}
                      virtualIndex={virtualIndex}
                      progress={progress}
                      geometry={geometry}
                    />
                  ))}
                </div>
              </div>

              <div className="services-wheel__content" aria-live="polite">
                {isDesktop ? (
                  <WheelDesktopPanel key={activeService.id} service={activeService} />
                ) : (
                  <div className="services-wheel__content-stack">
                    {ordered.map((service, index) => (
                      <WheelMobileContent
                        key={service.id}
                        service={service}
                        index={index}
                        progress={progress}
                        onOpenDetails={setModalService}
                      />
                    ))}
                  </div>
                )}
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
