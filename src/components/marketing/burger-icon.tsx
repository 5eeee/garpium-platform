"use client";

import { cn } from "@/lib/utils";

type BurgerIconProps = {
  open: boolean;
  className?: string;
};

export function BurgerIcon({ open, className }: BurgerIconProps) {
  return (
    <span
      className={cn("relative inline-flex h-5 w-6 flex-col justify-center", className)}
      aria-hidden="true"
    >
      <span
        className={cn(
          "absolute h-0.5 w-full rounded-full bg-foreground transition-all duration-300 ease-out",
          open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0.5",
        )}
      />
      <span
        className={cn(
          "absolute top-1/2 h-0.5 w-full -translate-y-1/2 rounded-full bg-foreground transition-all duration-300 ease-out",
          open ? "scale-x-0 opacity-0" : "opacity-100",
        )}
      />
      <span
        className={cn(
          "absolute h-0.5 w-full rounded-full bg-foreground transition-all duration-300 ease-out",
          open ? "bottom-1/2 translate-y-1/2 -rotate-45" : "bottom-0.5",
        )}
      />
    </span>
  );
}
