import CartTotals from "@/components/cart/cart-totals";
import DeliveryProgress from "@/components/cart/delivery-progress";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { Button } from "@/components/ui/button";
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
export default function OrderSummary({ items, totals, submitting }: Props) {
  return (
    <aside className="bg-surface hidden p-8 lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)] lg:block lg:max-h-[calc(100svh-var(--spacing-header)-3rem)] lg:overflow-y-auto xl:p-10">
      <RevealTrigger>
        <Reveal as="p" className="text-muted-foreground text-xs tracking-widest uppercase">
          Order summary
        </Reveal>
        <Reveal delay={AFTER_HEADING} className="pt-6">
          <OrderSummaryItems items={items} />
        </Reveal>
      </RevealTrigger>

      <RevealTrigger>
        <Reveal className="border-ink/10 mt-6 border-t pt-6">
          <CartTotals totals={totals} />
        </Reveal>
        <Reveal delay={STAGGER} className="border-ink/10 mt-6 border-t pt-6">
          <DeliveryProgress toFreeShipping={totals.toFreeShipping} />
        </Reveal>
        <Reveal delay={STAGGER * 2} className="pt-8">
          <Button type="submit" disabled={submitting} className="h-13 w-full">
            Place order
          </Button>
          <PrivacyNote className="mt-5" />
        </Reveal>
      </RevealTrigger>
    </aside>
  );
}
