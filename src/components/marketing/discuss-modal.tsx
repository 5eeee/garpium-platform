"use client";

import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/marketing/lead-form";

type DiscussModalTriggerProps = {
  children: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
};

export function DiscussModalTrigger({
  children,
  className,
  size = "md",
  variant = "primary",
}: DiscussModalTriggerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size={size}
        variant={variant}
        className={className}
        onClick={() => setOpen(true)}
      >
        {children}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Обсудить проект">
        <LeadForm
          source="popup"
          onSuccess={() => setOpen(false)}
          compact
        />
      </Modal>
    </>
  );
}
