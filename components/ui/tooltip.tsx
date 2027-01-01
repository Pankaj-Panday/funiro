"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

type Props = {
  label: string;
  // The element being described. It needs its own aria-label: a tooltip never shows on touch.
  children: React.ReactElement;
};

// A short label above an icon button, on hover and keyboard focus.
export function Tooltip({ label, children }: Props) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={200} render={children} />
      <TooltipPrimitive.Portal>
        {/* Above the cart sheet, which is at z-60. */}
        <TooltipPrimitive.Positioner sideOffset={6} className="z-70">
          <TooltipPrimitive.Popup className="bg-dark text-background origin-(--transform-origin) rounded-sm px-2.5 py-1.5 text-xs transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            {label}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
