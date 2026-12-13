import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  children: ReactNode;
  className?: string;
};

// Opens and closes its content by height (a 0fr → 1fr grid row) and opacity. Plain CSS so that
// panels switching at once (payment notes) start on the same frame and their heights always add
// up to the same total: nothing below them moves. Closed content stays mounted but inert.
export default function Collapse({ open, children, className }: Props) {
  return (
    <div
      inert={!open}
      className={cn(
        "ease-in-out-cubic grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        className,
      )}
    >
      <div
        className={cn(
          "min-h-0 overflow-hidden transition-opacity motion-reduce:transition-none",
          open ? "opacity-100 delay-150 duration-350" : "opacity-0 duration-250",
        )}
      >
        {children}
      </div>
    </div>
  );
}
