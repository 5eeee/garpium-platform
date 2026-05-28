import { useEffect, useRef, useState } from "react";

function easeOutQuint(progress: number) {
  return 1 - Math.pow(1 - progress, 5);
}

export function usePrefersReducedMotion() {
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

export function animationDurationForDelta(from: number, to: number) {
  const delta = Math.abs(to - from);
  const normalized = Math.min(1, delta / 120_000);
  return Math.round(1000 + normalized * 800);
}

export function useAnimatedNumber(
  target: number,
  reducedMotion: boolean,
  durationMs?: number,
) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    if (reducedMotion) {
      fromRef.current = target;
      setValue(target);
      return;
    }

    const from = fromRef.current;
    if (from === target) {
      return;
    }

    const duration = durationMs ?? animationDurationForDelta(from, target);

    let frameId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const next = from + (target - from) * easeOutQuint(progress);
      setValue(Math.round(next));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
        setValue(target);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [durationMs, reducedMotion, target]);

  return value;
}
