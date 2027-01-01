import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { ButtonLink } from "@/components/ui/button";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import type { CartTotals as Totals } from "@/lib/cart/cart-totals";

import CartTotals from "./cart-totals";
import CheckoutLink from "./checkout-link";
import DeliveryProgress from "./delivery-progress";

type Props = {
  totals: Totals;
};

export default function CartSummary({ totals }: Props) {
  return (
    <aside className="bg-surface p-8 lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)] xl:p-10">
      <RevealTrigger>
        <Reveal delay={AFTER_HEADING}>
          <DeliveryProgress toFreeShipping={totals.toFreeShipping} />
        </Reveal>
        <Reveal delay={AFTER_HEADING + STAGGER} className="border-ink/10 mt-8 border-t pt-8">
          <CartTotals totals={totals} />
        </Reveal>
        <Reveal delay={AFTER_HEADING + STAGGER * 2} className="mt-8 text-center">
          {/* Below lg the bar at the bottom of the screen has this button. */}
          <CheckoutLink
            hasSoldOut={totals.hasSoldOut}
            className="mb-6 hidden h-13 w-full lg:flex"
          />
          <ButtonLink
            href="/shop"
            variant="text"
            size="none"
            className="text-ink-muted decoration-ring font-normal underline underline-offset-4"
          >
            Continue shopping
          </ButtonLink>
        </Reveal>
      </RevealTrigger>
    </aside>
  );
}
