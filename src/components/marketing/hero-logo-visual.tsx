"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type VideoVariant = {
  id: "480" | "720" | "1080";
  minPixels: number;
  mp4: string;
  webm: string;
};

const VARIANTS: VideoVariant[] = [
  {
    id: "480",
    minPixels: 0,
    mp4: "/hero-animation-480.mp4",
    webm: "/hero-animation-480.webm",
  },
  {
    id: "720",
    minPixels: 520,
    mp4: "/hero-animation-720.mp4",
    webm: "/hero-animation-720.webm",
  },
  {
    id: "1080",
    minPixels: 900,
    mp4: "/hero-animation-1080.mp4",
    webm: "/hero-animation-1080.webm",
  },
];

function pickVariant(containerWidth: number, dpr: number) {
  const target = containerWidth * Math.min(dpr, 2);

  for (let index = VARIANTS.length - 1; index >= 0; index -= 1) {
    if (target >= VARIANTS[index].minPixels) {
      return VARIANTS[index];
    }
  }

  return VARIANTS[0];
}

function canPlayWebm() {
  if (typeof document === "undefined") return false;
  return document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
}

export function HeroLogoVisual({ className }: { className?: string }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<VideoVariant>(VARIANTS[0]);
  const [useWebm, setUseWebm] = useState(false);

  useEffect(() => {
    setUseWebm(canPlayWebm());
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const updateVariant = () => {
      const width = shell.getBoundingClientRect().width;
      if (width <= 0) return;
      const next = pickVariant(width, window.devicePixelRatio || 1);
      setVariant((current) => (current.id === next.id ? current : next));
    };

    updateVariant();

    const observer = new ResizeObserver(updateVariant);
    observer.observe(shell);
    window.addEventListener("resize", updateVariant);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateVariant);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const src = useWebm ? variant.webm : variant.mp4;
    if (video.dataset.src === src) return;

    const wasPlaying = !video.paused;
    video.dataset.src = src;
    video.src = src;
    video.load();

    if (wasPlaying) {
      void video.play().catch(() => undefined);
    }
  }, [variant, useWebm]);

  return (
    <div
      ref={shellRef}
      className={cn(
        "h-full min-h-0 w-full overflow-hidden rounded-media bg-neutral-100",
        className,
      )}
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover object-center"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="/hero-animation-poster.webp"
        aria-label="GARPIUM"
      >
        <source src="/hero-animation-720.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
