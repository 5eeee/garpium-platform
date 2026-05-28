"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildHeroPhrase,
  getHeroMorphStyleClass,
  getLongestHighlight,
  getLongestHighlightIndex,
  heroMorphStyleCount,
  heroTypewriterConfig,
  type HeroTypewriterConfig,
} from "@/lib/hero-typewriter";
import { useTextCaretPosition } from "@/components/marketing/use-text-caret-position";
import { cn } from "@/lib/utils";

type TypewriterTextProps = {
  className?: string;
  config?: HeroTypewriterConfig;
};

type Phase =
  | "pause"
  | "suffix-backward"
  | "deleting-word"
  | "typing-word"
  | "typing-prefix"
  | "suffix-forward";

type CaretPlacement = "none" | "prefix" | "highlight" | "suffix";

type RenderSlice = {
  prefix: string;
  prefixVisible: string;
  highlight: string;
  highlightVisible: string;
  suffix: string;
  suffixVisible: string;
};

function getHighlight(config: HeroTypewriterConfig, highlightIndex: number) {
  return config.highlights[highlightIndex % config.highlights.length] ?? "";
}

function buildSlice(
  config: HeroTypewriterConfig,
  highlightIndex: number,
  highlightCharCount: number,
  prefixCharCount: number,
  suffixCharCount: number,
): RenderSlice {
  const highlight = getHighlight(config, highlightIndex);

  return {
    prefix: config.prefix,
    prefixVisible: config.prefix.slice(0, Math.max(0, prefixCharCount)),
    highlight,
    highlightVisible: highlight.slice(0, Math.max(0, highlightCharCount)),
    suffix: config.suffix,
    suffixVisible: config.suffix.slice(0, Math.max(0, suffixCharCount)),
  };
}

function resolveCaretPlacement(
  showCursor: boolean,
  phase: Phase,
): CaretPlacement {
  if (!showCursor) return "none";
  if (phase === "typing-prefix") return "prefix";
  if (phase === "typing-word") return "highlight";
  if (
    phase === "suffix-backward" ||
    phase === "suffix-forward" ||
    phase === "pause"
  ) {
    return "suffix";
  }
  if (phase === "deleting-word") return "highlight";
  return "highlight";
}

function HiddenTail({ text, visibleCount }: { text: string; visibleCount: number }) {
  const hidden = text.slice(visibleCount);
  if (!hidden) return null;

  return (
    <span aria-hidden="true" className="invisible">
      {hidden}
    </span>
  );
}

function FixedCaret({ position }: { position: { left: number; top: number; height: number } }) {
  return (
    <span
      aria-hidden="true"
      className="typewriter-caret-bar typewriter-caret-bar--fixed"
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
        height: `${position.height}px`,
      }}
    />
  );
}

function PhraseContent({
  slice,
  caretPlacement,
  showCursor,
  suffixCaretAt,
  reserveHighlight,
  morphStyleIndex,
}: {
  slice: RenderSlice;
  caretPlacement: CaretPlacement;
  showCursor: boolean;
  suffixCaretAt: number | null;
  reserveHighlight?: string;
  morphStyleIndex: number;
}) {
  const morphStyleClass = getHeroMorphStyleClass(morphStyleIndex);
  const morphSlotRef = useRef<HTMLSpanElement>(null);
  const prefixLineRef = useRef<HTMLSpanElement>(null);
  const prefixTextRef = useRef<HTMLSpanElement>(null);
  const highlightTextRef = useRef<HTMLSpanElement>(null);
  const suffixLineRef = useRef<HTMLSpanElement>(null);
  const suffixTextRef = useRef<HTMLSpanElement>(null);

  const showPrefixCaret = showCursor && caretPlacement === "prefix";
  const showHighlightCaret = showCursor && caretPlacement === "highlight";
  const showSuffixCaret = showCursor && caretPlacement === "suffix";

  const visibleLen = slice.highlightVisible.length;
  const prefixVisibleLen = slice.prefixVisible.length;
  const suffixVisibleLen = slice.suffixVisible.length;
  const highlightNode = slice.highlightVisible ? (
    <span
      ref={highlightTextRef}
      className={cn("typewriter-morph-word", morphStyleClass)}
    >
      {slice.highlightVisible}
    </span>
  ) : (
    <span
      ref={highlightTextRef}
      className={cn("typewriter-morph-word", morphStyleClass, "typewriter-morph-word--empty")}
    />
  );

  const suffixCaretIndex =
    showSuffixCaret && suffixCaretAt !== null
      ? Math.min(Math.max(0, suffixCaretAt), suffixVisibleLen)
      : -1;

  const highlightCaretIndex = showHighlightCaret ? visibleLen : -1;
  const prefixCaretIndex = showPrefixCaret ? prefixVisibleLen : -1;

  const prefixCaretPos = useTextCaretPosition(
    prefixTextRef,
    prefixLineRef,
    prefixCaretIndex,
    showPrefixCaret && prefixCaretIndex >= 0,
  );

  const suffixCaretPos = useTextCaretPosition(
    suffixTextRef,
    suffixLineRef,
    suffixCaretIndex,
    showSuffixCaret && suffixCaretIndex >= 0,
  );

  const highlightCaretPos = useTextCaretPosition(
    highlightTextRef,
    morphSlotRef,
    highlightCaretIndex,
    showHighlightCaret && highlightCaretIndex >= 0,
  );

  return (
    <>
      <span ref={prefixLineRef} className="typewriter-main-line">
        <span className="typewriter-prefix">
          <span ref={prefixTextRef}>{slice.prefixVisible.trimEnd()}</span>
          <HiddenTail text={slice.prefix} visibleCount={prefixVisibleLen} />
        </span>
        <span ref={morphSlotRef} className="typewriter-morph-slot">
          <span aria-hidden="true" className="typewriter-morph-slot__reserve">
            {reserveHighlight ?? slice.highlight}
          </span>
          <span className="typewriter-morph-slot__content">
            {highlightNode}
            <HiddenTail text={slice.highlight} visibleCount={visibleLen} />
          </span>
          {highlightCaretPos ? <FixedCaret position={highlightCaretPos} /> : null}
        </span>
        {prefixCaretPos ? <FixedCaret position={prefixCaretPos} /> : null}
      </span>
      <span ref={suffixLineRef} className="typewriter-suffix-line">
        <span className="typewriter-suffix-text">
          <span ref={suffixTextRef}>{slice.suffixVisible}</span>
          <HiddenTail text={slice.suffix} visibleCount={suffixVisibleLen} />
        </span>
        {suffixCaretPos ? <FixedCaret position={suffixCaretPos} /> : null}
      </span>
    </>
  );
}

export function TypewriterText({
  className,
  config = heroTypewriterConfig,
}: TypewriterTextProps) {
  const longestHighlight = useMemo(
    () => getLongestHighlight(config),
    [config],
  );
  const longestHighlightIndex = useMemo(
    () => getLongestHighlightIndex(config),
    [config],
  );
  const reserveSlice = useMemo(
    () =>
      buildSlice(
        config,
        longestHighlightIndex,
        longestHighlight.length,
        config.prefix.length,
        config.suffix.length,
      ),
    [config, longestHighlight.length, longestHighlightIndex],
  );
  const fallbackPhrase = useMemo(
    () => buildHeroPhrase(config, 0),
    [config],
  );

  const [mounted, setMounted] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [prefixCharCount, setPrefixCharCount] = useState(0);
  const [highlightCharCount, setHighlightCharCount] = useState(0);
  const [suffixCharCount, setSuffixCharCount] = useState(0);
  const [morphStyleIndex, setMorphStyleIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing-prefix");
  const [showCursor, setShowCursor] = useState(false);
  const [suffixCaretPos, setSuffixCaretPos] = useState(0);
  const [animationReady, setAnimationReady] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      const highlight = getHighlight(config, 0);
      setHighlightIndex(0);
      setPrefixCharCount(config.prefix.length);
      setHighlightCharCount(highlight.length);
      setSuffixCharCount(config.suffix.length);
      setMorphStyleIndex(0);
      setSuffixCaretPos(config.suffix.length);
      setPhase("pause");
      setShowCursor(false);
      setAnimationReady(true);
      return;
    }

    let cancelled = false;
    let timeoutId = 0;
    let morphIntervalId = 0;

    const clearTimers = () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(morphIntervalId);
      morphIntervalId = 0;
    };

    const schedule = (delay: number, fn: () => void) => {
      timeoutId = window.setTimeout(() => {
        if (!cancelled) fn();
      }, delay);
    };

    const typingDelay = () =>
      config.typeMs + Math.round(Math.random() * config.typeJitterMs);

    let localHighlightIndex = 0;
    let localPrefixCharCount = 0;
    let localHighlightCharCount = 0;
    let localSuffixCharCount = 0;
    let localSuffixCaretPos = 0;
    let localSuffixLockedFull = false;
    let localPhase: Phase = "typing-prefix";

    const syncSuffix = (count: number) => {
      localSuffixCharCount = count;
      localSuffixCaretPos = count;
      setSuffixCharCount(count);
      setSuffixCaretPos(count);
    };

    const syncSuffixFull = () => {
      localSuffixCharCount = config.suffix.length;
      localSuffixCaretPos = config.suffix.length;
      setSuffixCharCount(localSuffixCharCount);
      setSuffixCaretPos(localSuffixCaretPos);
    };

    const startMorphLoop = () => {
      if (morphIntervalId) return;
      morphIntervalId = window.setInterval(() => {
        setMorphStyleIndex((prev) => (prev + 1) % heroMorphStyleCount);
      }, config.morphMs);
    };

    const stopMorphLoop = () => {
      window.clearInterval(morphIntervalId);
      morphIntervalId = 0;
      setMorphStyleIndex(0);
    };

    const beginSuffixForward = () => {
      localSuffixCaretPos = 0;
      setSuffixCaretPos(0);
      if (localSuffixLockedFull) {
        syncSuffixFull();
        localSuffixCaretPos = 0;
        setSuffixCaretPos(0);
      } else {
        syncSuffix(0);
      }
      localPhase = "suffix-forward";
      setPhase("suffix-forward");
      schedule(config.rewindStepMs, step);
    };

    const beginBackwardSuffixPass = () => {
      localPhase = "suffix-backward";
      if (localSuffixLockedFull) {
        syncSuffixFull();
      } else {
        syncSuffix(config.suffix.length);
      }
      localSuffixCaretPos = config.suffix.length;
      setSuffixCaretPos(localSuffixCaretPos);
      setPhase("suffix-backward");
      schedule(config.rewindStepMs, step);
    };

    const step = () => {
      if (localPhase === "typing-prefix") {
        localPrefixCharCount += 1;
        setPrefixCharCount(localPrefixCharCount);
        setPhase("typing-prefix");

        if (localPrefixCharCount >= config.prefix.length) {
          localPhase = "typing-word";
          setPhase("typing-word");
          schedule(typingDelay(), step);
          return;
        }

        schedule(typingDelay(), step);
        return;
      }

      if (localPhase === "suffix-forward") {
        localSuffixCaretPos += 1;
        setSuffixCaretPos(localSuffixCaretPos);
        setPhase("suffix-forward");

        if (!localSuffixLockedFull) {
          localSuffixCharCount = localSuffixCaretPos;
          setSuffixCharCount(localSuffixCharCount);
        }

        if (localSuffixCaretPos >= config.suffix.length) {
          localSuffixLockedFull = true;
          syncSuffixFull();
          localPhase = "pause";
          setPhase("pause");
          schedule(config.pauseMs, beginBackwardSuffixPass);
          return;
        }

        schedule(config.rewindStepMs, step);
        return;
      }

      if (localPhase === "suffix-backward") {
        localSuffixCaretPos -= 1;
        setSuffixCaretPos(localSuffixCaretPos);
        setPhase("suffix-backward");

        if (localSuffixLockedFull) {
          setSuffixCharCount(config.suffix.length);
        } else {
          localSuffixCharCount = localSuffixCaretPos;
          setSuffixCharCount(localSuffixCharCount);
        }

        if (localSuffixCaretPos <= 0) {
          localSuffixCaretPos = 0;
          setSuffixCaretPos(0);
          if (localSuffixLockedFull) {
            setSuffixCharCount(config.suffix.length);
          }
          localPhase = "deleting-word";
          setPhase("deleting-word");
          stopMorphLoop();
          schedule(config.returnStepMs, step);
          return;
        }

        schedule(config.rewindStepMs, step);
        return;
      }

      if (localPhase === "deleting-word") {
        localHighlightCharCount -= 1;
        setHighlightCharCount(localHighlightCharCount);
        setPhase("deleting-word");

        if (localHighlightCharCount <= 0) {
          localHighlightIndex =
            (localHighlightIndex + 1) % config.highlights.length;
          setHighlightIndex(localHighlightIndex);
          localPhase = "typing-word";
          setPhase("typing-word");
          schedule(typingDelay(), step);
          return;
        }

        schedule(config.deleteMs, step);
        return;
      }

      if (localPhase === "typing-word") {
        const nextHighlight = getHighlight(config, localHighlightIndex);
        localHighlightCharCount += 1;
        setHighlightCharCount(localHighlightCharCount);
        setHighlightIndex(localHighlightIndex);
        setPhase("typing-word");

        if (localHighlightCharCount >= nextHighlight.length) {
          startMorphLoop();
          beginSuffixForward();
          return;
        }

        schedule(typingDelay(), step);
      }
    };

    clearTimers();
    localHighlightIndex = 0;
    localPrefixCharCount = 0;
    localHighlightCharCount = 0;
    localSuffixCharCount = 0;
    localSuffixCaretPos = 0;
    localPhase = "typing-prefix";

    setHighlightIndex(0);
    setPrefixCharCount(0);
    setHighlightCharCount(0);
    setSuffixCharCount(0);
    setMorphStyleIndex(0);
    setSuffixCaretPos(0);
    setPhase("typing-prefix");
    setAnimationReady(true);
    setShowCursor(true);

    schedule(typingDelay(), step);

    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [mounted, config]);

  const visibleSlice = buildSlice(
    config,
    highlightIndex,
    highlightCharCount,
    prefixCharCount,
    suffixCharCount,
  );
  const caretPlacement = resolveCaretPlacement(showCursor, phase);
  const suffixCaretAt =
    caretPlacement === "suffix" ? suffixCaretPos : null;
  const ariaText = buildHeroPhrase(config, highlightIndex);

  return (
    <h1
      className={cn(
        "typewriter-heading relative min-w-0 text-left break-words",
        className,
      )}
      aria-label={ariaText}
    >
      <span className="typewriter-stack grid [grid-template-areas:'stack']">
        <span
          aria-hidden="true"
          className="typewriter-stack__reserve invisible [grid-area:stack] block min-w-0 max-w-full text-left break-words"
        >
          <PhraseContent
            slice={reserveSlice}
            caretPlacement="none"
            showCursor={false}
            suffixCaretAt={null}
            reserveHighlight={longestHighlight}
            morphStyleIndex={0}
          />
        </span>

        <span className="typewriter-stack__live relative [grid-area:stack] text-left break-words">
          <span className="block min-w-0 max-w-full" suppressHydrationWarning>
            {animationReady ? (
              <PhraseContent
                slice={visibleSlice}
                caretPlacement={caretPlacement}
                showCursor={showCursor}
                suffixCaretAt={suffixCaretAt}
                reserveHighlight={longestHighlight}
                morphStyleIndex={morphStyleIndex}
              />
            ) : (
              fallbackPhrase
            )}
          </span>
        </span>
      </span>
    </h1>
  );
}
