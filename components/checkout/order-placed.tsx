import CartTotals from "@/components/cart/cart-totals";
import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
import { ButtonLink } from "@/components/ui/button";
import { AFTER_HEADING, STAGGER } from "@/constants/shared/motion.constants";
import type { CartTotals as Totals } from "@/lib/cart/cart-totals";
import type { CartItem } from "@/types/cart/cart.types";

import OrderSummaryItems from "./order-summary-items";

export type PlacedOrder = {
  firstName: string;
  email: string;
  // Snapshotted before the cart is cleared.
  items: CartItem[];
  totals: Totals;
};

type Props = {
  order: PlacedOrder;
};

export default function OrderPlaced({ order }: Props) {
  const { firstName, email, items, totals } = order;

  return (
    <div className="content-container grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-16">
      <div className="lg:py-12">
        <RevealTrigger>
          <Reveal as="p" className="text-muted-foreground text-xs tracking-widest uppercase">
            Order placed
          </Reveal>
          <MaskReveal as="h1" delay={AFTER_HEADING} className="text-display mt-4 font-medium">
            Thank you, {firstName}.
          </MaskReveal>
        </RevealTrigger>
        <RevealTrigger>
          <Reveal as="p" delay={AFTER_HEADING} className="text-ink-muted mt-5">
            We&apos;ve sent the details to <span className="text-ink">{email}</span>.
          </Reveal>
          <Reveal
            delay={AFTER_HEADING + STAGGER}
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <ButtonLink href="/shop" className="h-13 px-8">
              Continue shopping
            </ButtonLink>
            <ButtonLink href="/" variant="text" size="none" className="text-ink-muted font-normal">
              Back to home
            </ButtonLink>
          </Reveal>
        </RevealTrigger>
      </div>

      <aside className="bg-surface p-8 xl:p-10">
        <RevealTrigger>
          <Reveal as="p" className="text-muted-foreground text-xs tracking-widest uppercase">
            Your order
          </Reveal>
          <Reveal delay={AFTER_HEADING} className="pt-6">
            <OrderSummaryItems items={items} />
          </Reveal>
        </RevealTrigger>
        <RevealTrigger>
          <Reveal className="border-ink/10 mt-6 border-t pt-6">
            <CartTotals totals={totals} />
          </Reveal>
        </RevealTrigger>
      </aside>
    </div>
  );
}
