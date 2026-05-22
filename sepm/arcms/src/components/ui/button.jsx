import React from "react";
import { cn } from "@/lib/utils";

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const base =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-ring] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

  const variants = {
    default:     "bg-[--color-primary] text-[--color-primary-foreground] hover:bg-[--color-primary]/90",
    destructive: "bg-[--color-destructive] text-[--color-destructive-foreground] hover:bg-[--color-destructive]/90",
    outline:     "border border-[--color-input] bg-[--color-background] hover:bg-[--color-accent] hover:text-[--color-accent-foreground]",
    secondary:   "bg-[--color-secondary] text-[--color-secondary-foreground] hover:bg-[--color-secondary]/80",
    ghost:       "hover:bg-[--color-accent] hover:text-[--color-accent-foreground]",
    link:        "text-[--color-primary] underline-offset-4 hover:underline",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm:      "h-9 rounded-md px-3",
    lg:      "h-11 rounded-md px-8",
    icon:    "h-10 w-10",
  };

  return (
    <button
      ref={ref}
      className={cn(base, variants[variant] ?? variants.default, sizes[size] ?? sizes.default, className)}
      {...props}
    />
  );
});
Button.displayName = "Button";

export { Button };
