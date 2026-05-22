import * as React from "react";
import { cn } from "@/lib/utils";

function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default:     "border-transparent bg-[--color-primary] text-[--color-primary-foreground]",
    secondary:   "border-transparent bg-[--color-secondary] text-[--color-secondary-foreground]",
    destructive: "border-transparent bg-[--color-destructive] text-[--color-destructive-foreground]",
    outline:     "border-[--color-border] text-[--color-foreground]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variants[variant] ?? variants.default,
        className
      )}
      {...props}
    />
  );
}

export { Badge };
