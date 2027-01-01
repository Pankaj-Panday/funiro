"use client";

import { AnimatePresence, motion } from "motion/react";

import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import SlidingValue from "@/components/shared/sliding-value";
import TotalBar from "@/components/shared/total-bar";
import { AFTER_HEADING, cascadeDelay, STAGGER } from "@/constants/shared/motion.constants";
import { useCartRefresh } from "@/hooks/use-cart-refresh";
import { useHydrated } from "@/hooks/use-hydrated";
import { useLoweredNotes } from "@/hooks/use-lowered-notes";
import { useCart } from "@/lib/cart/cart-store";
import { getCartTotals } from "@/lib/cart/cart-totals";

import CartRow from "./cart-row";
import CartSummary from "./cart-summary";
import CartWithoutItems from "./cart-without-items";
import CheckoutLink from "./checkout-link";
import SaveFailed from "./save-failed";

const formatCount = (count: number) => `${count} ${count === 1 ? "item" : "items"}`;

export default function CartContents() {
  const items = useCart((state) => state.items);
  const hydrated = useHydrated();
  const totals = getCartTotals(items);
  useCartRefresh();
  useLoweredNotes();

  return (
    <section className="min-h-130 pt-10">
      <SaveFailed className="content-container pb-6" />
      {/* The saved cart only exists in the browser, so wait for it instead of flashing an empty one. */}
      {hydrated && (
        <AnimatePresence mode="wait">
          {items.length === 0 ? (
            <div key="empty" className="content-container">
              <CartWithoutItems className="bg-surface min-h-130" />
            </div>
          ) : (
            <motion.div key="filled" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <div className="content-container">
                <div className="border-border flex items-baseline justify-between border-b pb-6">
                  <MaskReveal as="h1" className="text-heading font-medium">
                    Your cart
                  </MaskReveal>
                  <Reveal delay={AFTER_HEADING} className="text-muted-foreground text-sm">
                    <SlidingValue value={totals.totalItems} format={formatCount} />
                  </Reveal>
                </div>

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8 xl:gap-16">
                  <ul>
                    <AnimatePresence>
                      {items.map((item, index) => (
                        <CartRow key={item.id} item={item} delay={cascadeDelay(index, STAGGER)} />
                      ))}
                    </AnimatePresence>
                  </ul>

                  <div className="lg:h-full lg:pt-8">
                    <CartSummary totals={totals} />
                  </div>
                </div>
              </div>

              <TotalBar total={totals.total}>
                <CheckoutLink hasSoldOut={totals.hasSoldOut} className="h-13 flex-1" />
              </TotalBar>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
