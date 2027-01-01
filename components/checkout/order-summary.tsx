import CartTotals from "@/components/cart/cart-totals";
import DeliveryProgress from "@/components/cart/delivery-progress";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { Button, ButtonLink } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import type { CartTotals as Totals } from "@/lib/cart/cart-totals";
import type { CartItem } from "@/types/cart/cart.types";

import OrderSummaryItems from "./order-summary-items";
import PrivacyNote from "./privacy-note";

type Props = {
  items: CartItem[];
  totals: Totals;
  submitting: boolean;
};

// The lg+ card beside the form. Below lg the toggle and the bottom bar take its place.
// When the card is taller than the screen only the item list scrolls, so the totals and the
// Place order button stay in view. The bottom part is kept compact so a short screen still
// shows a couple of items.
export default function OrderSummary({ items, totals, submitting }: Props) {
  return (
    <aside className="bg-surface hidden p-6 lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)] lg:flex lg:max-h-[calc(100svh-var(--spacing-header)-3rem)] lg:flex-col xl:p-8">
      <RevealTrigger className="flex min-h-0 flex-1 flex-col">
        <Reveal as="p" className="text-muted-foreground text-xs tracking-widest uppercase">
          Order summary
        </Reveal>
        <Reveal delay={AFTER_HEADING} className="mt-3 flex min-h-0 flex-1 flex-col">
          <ScrollArea className="min-h-0 flex-1">
            {/* pt-2 leaves room for the quantity badges, pr-4 keeps the scrollbar off the prices. */}
            <div className="pt-2 pr-4">
              <OrderSummaryItems items={items} />
            </div>
          </ScrollArea>
        </Reveal>
      </RevealTrigger>

      <RevealTrigger className="shrink-0">
        <Reveal className="border-ink/10 mt-4 border-t pt-4">
          <CartTotals totals={totals} compact />
        </Reveal>
        <Reveal delay={STAGGER} className="border-ink/10 mt-4 border-t pt-4">
          <DeliveryProgress toFreeShipping={totals.toFreeShipping} />
        </Reveal>
        <Reveal delay={STAGGER * 2} className="pt-5">
          {totals.hasSoldOut ? (
            <ButtonLink href="/cart" className="h-11 w-full">
              Review your cart
            </ButtonLink>
          ) : (
            <Button type="submit" disabled={submitting} className="h-11 w-full">
              Place order
            </Button>
          )}
          <PrivacyNote className="mt-3" />
        </Reveal>
      </RevealTrigger>
    </aside>
  );
}
