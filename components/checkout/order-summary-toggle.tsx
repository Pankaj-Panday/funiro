"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import CartTotals from "@/components/cart/cart-totals";
import DeliveryProgress from "@/components/cart/delivery-progress";
import Collapse from "@/components/shared/collapse";
import { formatPrice } from "@/components/shared/format-price";
import Reveal from "@/components/shared/reveal";
import SlidingValue from "@/components/shared/sliding-value";
import { Button } from "@/components/ui/button";
import type { CartTotals as Totals } from "@/lib/cart/cart-totals";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types/cart/cart.types";

import OrderSummaryItems from "./order-summary-items";

type Props = {
  items: CartItem[];
  totals: Totals;
};

// Below lg: the order summary folds away behind a bar that already shows the total.
export default function OrderSummaryToggle({ items, totals }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <Reveal className="bg-surface mb-2 lg:hidden">
      <Button
        type="button"
        variant="text"
        size="none"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        // The base press nudge would shift this whole full-width bar, so it stays put here.
        className="flex h-14 w-full justify-between px-5 font-normal active:translate-y-0"
      >
        <span className="text-ink-muted flex items-center gap-2 text-sm">
          {/* Both labels share one cell, so the chevron doesn't jump when the text swaps. */}
          <span className="grid text-left">
            <span className={cn("col-start-1 row-start-1", open && "invisible")}>
              Show order summary
            </span>
            <span className={cn("col-start-1 row-start-1", !open && "invisible")}>
              Hide order summary
            </span>
          </span>
          <ChevronDown
            className={cn("ease-expo-out size-3.5 duration-500", open && "rotate-180")}
            aria-hidden
          />
        </span>
        <SlidingValue
          value={totals.total}
          format={formatPrice}
          className="text-lead font-serif font-medium"
        />
      </Button>

      <div id={panelId}>
        <Collapse open={open}>
          <div className="grid gap-6 px-5 pt-2 pb-6">
            <OrderSummaryItems items={items} />
            <CartTotals totals={totals} className="border-ink/10 border-t pt-6" />
            <DeliveryProgress
              toFreeShipping={totals.toFreeShipping}
              className="border-ink/10 border-t pt-6"
            />
          </div>
        </Collapse>
      </div>
    </Reveal>
  );
}
