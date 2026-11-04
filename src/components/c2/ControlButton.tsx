import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Pressed / menu open: blue gradient + glow. */
  active?: boolean;
  /** Layer that is switched on: solid blue, as in the operator reference. */
  selected?: boolean;
  /** Large dark-navy action button at the end of the row. */
  primary?: boolean;
  /** Small white corner triangle: the button opens a sub-menu. */
  submenu?: boolean;
};

/**
 * Square map control copied from the operator reference: dark see-through face, thin light edge,
 * small corners with a larger rounded top-right corner.
 */
export const ControlButton = forwardRef<HTMLButtonElement, Props>(
  ({ active, selected, primary, submenu, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      data-active={active ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-[5px] rounded-tr-[14px] border text-foreground transition-[transform,box-shadow,opacity] duration-120 hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45",
        primary ? "size-[56px] rounded-tr-[16px]" : "size-[46px]",
        active
          ? "border-active bg-[image:var(--gradient-active)] shadow-[var(--shadow-active)]"
          : primary
            ? "border-foreground/70 bg-[image:var(--gradient-navy)] shadow-[var(--shadow-card)]"
            : selected
              ? "border-foreground/60 bg-active-strong"
              : "border-foreground/60 bg-panel/75",
        className,
      )}
      {...props}
    >
      {children}
      {submenu && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[3px] left-[3px] size-[7px] bg-foreground/90 [clip-path:polygon(0_0,0_100%,100%_100%)]"
        />
      )}
    </button>
  ),
);
ControlButton.displayName = "ControlButton";
