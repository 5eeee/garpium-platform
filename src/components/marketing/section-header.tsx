import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  kicker: string;
  title: string;
  description?: string;
  align?: "left" | "right";
  action?: ReactNode;
  className?: string;
};

export function SectionHeader({
  kicker,
  title,
  description,
  align = "left",
  action,
  className,
}: SectionHeaderProps) {
  const intro = (
    <div
      className={cn(
        "max-w-3xl space-y-1.5",
        align === "right" && "ml-auto text-right",
      )}
    >
      <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
        {kicker}
      </p>
      <h2 className="text-heading font-black">{title}</h2>
      {description ? (
        <p className="text-lead text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );

  if (action) {
    return (
      <div
        className={cn(
          "mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end",
          align === "right" && "md:flex-row-reverse",
          className,
        )}
      >
        <div
          className={cn(
            "max-w-3xl space-y-1.5",
            align === "right" && "ml-auto text-right",
          )}
        >
          <p className="text-small-fluid font-bold uppercase tracking-[0.3em] text-accent">
            {kicker}
          </p>
          <h2 className="text-heading font-black">{title}</h2>
          {description ? (
            <p className="text-lead text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="shrink-0">{action}</div>
      </div>
    );
  }

  return <div className={cn("mb-5", className)}>{intro}</div>;
}
