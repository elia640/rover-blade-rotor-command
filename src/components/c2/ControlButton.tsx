import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean };

/** Square map control button (StyledButton pattern: idle / active gradient + glow). */
export const ControlButton = forwardRef<HTMLButtonElement, Props>(
  ({ active, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      data-active={active ? "true" : undefined}
      className={cn(
        "flex size-[46px] items-center justify-center rounded-[4px] border-2 text-foreground transition-[transform,box-shadow,opacity] duration-120 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45",
        active
          ? "border-active bg-[image:var(--gradient-active)] shadow-[var(--shadow-active)]"
          : "border-foreground/70 bg-panel/90",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
ControlButton.displayName = "ControlButton";
