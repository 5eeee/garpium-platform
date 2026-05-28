"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ServiceWheelDetailBody } from "@/components/marketing/service-wheel-detail-body";
import { cn } from "@/lib/utils";

type ServiceWheelDetailModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  slug: string;
  excerpt: string;
};

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M5 5L15 15M15 5L5 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ServiceWheelDetailModal({
  open,
  onClose,
  title,
  slug,
  excerpt,
}: ServiceWheelDetailModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const blockBackgroundTouch = (event: TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (target.closest(".services-wheel-modal-panel__body")) return;

      event.preventDefault();
    };

    html.classList.add("services-wheel-modal-open");
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    document.addEventListener("keydown", onKey);
    document.addEventListener("touchmove", blockBackgroundTouch, { passive: false });

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("touchmove", blockBackgroundTouch);

      html.classList.remove("services-wheel-modal-open");
      html.style.overflow = "";
      body.style.overflow = "";
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="services-wheel-modal-layer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="services-wheel-modal-title"
    >
      <button
        type="button"
        className="services-wheel-modal-layer__backdrop"
        onClick={onClose}
        aria-label="Закрыть"
      />
      <div className={cn("services-wheel-modal-panel")}>
        <header className="services-wheel-modal-panel__head">
          <h2 id="services-wheel-modal-title" className="services-wheel-modal-panel__title">
            {title}
          </h2>
          <button
            type="button"
            className="services-wheel-modal-panel__close"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <CloseIcon />
          </button>
        </header>
        <div className="services-wheel-modal-panel__body">
          <ServiceWheelDetailBody slug={slug} excerpt={excerpt} className="services-wheel-modal" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
