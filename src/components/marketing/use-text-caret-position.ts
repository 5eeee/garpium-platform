"use client";

import { useEffect, useState, type RefObject } from "react";

export type CaretPosition = {
  left: number;
  top: number;
  height: number;
};

function resolveTextCaretTarget(
  root: HTMLElement,
  caretIndex: number,
): { node: Text; offset: number } | null {
  const clamped = Math.max(0, caretIndex);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode() as Text | null;

  if (!node) {
    return null;
  }

  if (clamped === 0) {
    return { node, offset: 0 };
  }

  let remaining = clamped;
  let lastNode: Text = node;

  while (node) {
    lastNode = node;
    const length = node.textContent?.length ?? 0;

    if (remaining <= length) {
      return { node, offset: remaining };
    }

    remaining -= length;
    node = walker.nextNode() as Text | null;
  }

  return {
    node: lastNode,
    offset: lastNode.textContent?.length ?? 0,
  };
}

function measureCaretPosition(
  textEl: HTMLElement,
  boundsEl: HTMLElement,
  caretIndex: number,
): CaretPosition | null {
  const target = resolveTextCaretTarget(textEl, caretIndex);
  const boundsRect = boundsEl.getBoundingClientRect();
  const styles = window.getComputedStyle(textEl);
  const fallbackHeight = parseFloat(styles.lineHeight) || 16;

  if (!target) {
    return {
      left: 0,
      top: 0,
      height: fallbackHeight,
    };
  }

  const range = document.createRange();
  range.setStart(target.node, target.offset);
  range.setEnd(target.node, target.offset);

  const rects = range.getClientRects();
  const markerRect =
    rects.length > 0
      ? rects[rects.length - 1]
      : range.getBoundingClientRect();

  const left =
    caretIndex <= 0
      ? markerRect.left - boundsRect.left
      : markerRect.right - boundsRect.left;

  return {
    left,
    top: markerRect.top - boundsRect.top,
    height: markerRect.height > 0 ? markerRect.height : fallbackHeight,
  };
}

export function useTextCaretPosition(
  textRef: RefObject<HTMLElement | null>,
  boundsRef: RefObject<HTMLElement | null>,
  caretIndex: number,
  enabled: boolean,
) {
  const [position, setPosition] = useState<CaretPosition | null>(null);

  useEffect(() => {
    if (!enabled || caretIndex < 0) {
      setPosition(null);
      return;
    }

    const measure = () => {
      const textEl = textRef.current;
      const boundsEl = boundsRef.current;
      if (!textEl || !boundsEl) return;
      setPosition(measureCaretPosition(textEl, boundsEl, caretIndex));
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    if (textRef.current) resizeObserver.observe(textRef.current);
    if (boundsRef.current) resizeObserver.observe(boundsRef.current);

    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => undefined);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [textRef, boundsRef, caretIndex, enabled]);

  return position;
}
