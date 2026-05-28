import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type CheckboxProps = InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  error?: string;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={inputId}
          className="flex cursor-pointer items-start gap-3 text-sm"
        >
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className={cn(
              "mt-1 size-4 shrink-0 rounded border-border accent-accent",
              className,
            )}
            {...props}
          />
          <span className="text-muted-foreground">{label}</span>
        </label>
        {error ? <span className="text-error text-xs">{error}</span> : null}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";
