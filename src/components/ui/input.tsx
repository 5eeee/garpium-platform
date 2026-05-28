import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <label className="flex w-full flex-col gap-2 text-sm">
        {label ? <span className="text-muted-foreground">{label}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-input border border-border bg-card px-4 py-3 text-base text-foreground outline-none transition placeholder:text-muted focus:border-accent md:text-[0.96875rem]",
            error && "border-error",
            className,
          )}
          {...props}
        />
        {error ? <span className="text-error text-xs">{error}</span> : null}
      </label>
    );
  },
);

Input.displayName = "Input";
