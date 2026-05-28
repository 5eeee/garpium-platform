"use client";

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getCarouselDotIndices } from "@/lib/carousel-utils";
import { cn } from "@/lib/utils";

type SwipeCarouselProps = {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
  maxDots?: number;
};

export function SwipeCarousel({
  children,
  className,
  trackClassName,
  maxDots = 3,
}: SwipeCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(
    () => Children.toArray(children).filter(isValidElement),
    [children],
  );
  const itemCount = slides.length;

  const updateActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || itemCount === 0) return;

    const slideElements = Array.from(track.children) as HTMLElement[];
    if (slideElements.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;

    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slideElements.forEach((slide, index) => {
      const slideRect = slide.getBoundingClientRect();
      const slideCenter = slideRect.left + slideRect.width / 2;
      const distance = Math.abs(slideCenter - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex(closestIndex);
  }, [itemCount]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateActiveIndex();
    track.addEventListener("scroll", updateActiveIndex, { passive: true });
    window.addEventListener("resize", updateActiveIndex);

    return () => {
      track.removeEventListener("scroll", updateActiveIndex);
      window.removeEventListener("resize", updateActiveIndex);
    };
  }, [updateActiveIndex, itemCount]);

  function scrollToIndex(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[index] as HTMLElement | undefined;
    if (!slide) return;
    slide.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
    setActiveIndex(index);
  }

  if (itemCount === 0) return null;

  const dotIndices = getCarouselDotIndices(itemCount, activeIndex, maxDots);

  return (
    <div className={cn("swipe-carousel", className)}>
      <div ref={trackRef} className={cn("swipe-carousel__track", trackClassName)}>
        {slides.map((child, index) => (
          <div
            key={child.key ?? index}
            className={cn(
              "swipe-carousel__slide",
              index === activeIndex && "swipe-carousel__slide--active",
            )}
          >
            {child}
          </div>
        ))}
      </div>

      {itemCount > 1 ? (
        <div className="swipe-carousel__controls">
          <button
            type="button"
            className="swipe-carousel__nav-btn"
            aria-label="Предыдущий слайд"
            disabled={activeIndex === 0}
            onClick={() => scrollToIndex(activeIndex - 1)}
          >
            ‹
          </button>

          <div className="swipe-carousel__dots" role="tablist">
            {dotIndices.map((index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-label={`Слайд ${index + 1}`}
                aria-selected={index === activeIndex}
                className={cn(
                  "swipe-carousel__dot",
                  index === activeIndex && "swipe-carousel__dot--active",
                )}
                onClick={() => scrollToIndex(index)}
              />
            ))}
          </div>

          <button
            type="button"
            className="swipe-carousel__nav-btn"
            aria-label="Следующий слайд"
            disabled={activeIndex >= itemCount - 1}
            onClick={() => scrollToIndex(activeIndex + 1)}
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  );
}
