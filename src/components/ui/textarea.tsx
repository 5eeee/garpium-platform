import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <label className="flex w-full flex-col gap-2 text-sm">
        {label ? <span className="text-muted-foreground">{label}</span> : null}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "min-h-[120px] w-full resize-y rounded-input border border-border bg-card px-4 py-3 text-base text-foreground outline-none transition placeholder:text-muted focus:border-accent md:text-[0.96875rem]",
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

Textarea.displayName = "Textarea";
