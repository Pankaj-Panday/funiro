"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";

import Reveal from "@/components/shared/reveal";
import SlidingValue from "@/components/shared/sliding-value";
import { ButtonLink } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cascadeDelay, SHEET_CONTENT_DELAY, STAGGER } from "@/constants/shared/motion.constants";
import { useCartRefresh } from "@/hooks/use-cart-refresh";
import { useLoweredNotes } from "@/hooks/use-lowered-notes";
import { useCartSheet } from "@/lib/cart/cart-sheet-store";
import { useCart } from "@/lib/cart/cart-store";
import { getCartTotals } from "@/lib/cart/cart-totals";

import CartRow from "./cart-row";
import CartTotals from "./cart-totals";
import CartWithoutItems from "./cart-without-items";
import CheckoutLink from "./checkout-link";
import DeliveryProgress from "./delivery-progress";
import SaveFailed from "./save-failed";

// A quick view of the cart over the current page; the full page is one link away.
export default function CartSheet() {
  const pathname = usePathname();
  const { openOn, close } = useCartSheet();
  const items = useCart((state) => state.items);
  const totals = getCartTotals(items);
  const open = openOn === pathname;
  useCartRefresh(open);
  useLoweredNotes(open);

  return (
    <Sheet open={open} onOpenChange={(open) => !open && close()}>
      <SheetContent
        overlayClassName="z-55"
        className="z-60 gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-110"
      >
        <SheetHeader className="border-border border-b px-6 py-4">
          <SheetTitle className="text-subheading font-serif">
            Cart{" "}
            {totals.totalItems > 0 && (
              <span className="text-muted-foreground font-normal">
                (<SlidingValue value={totals.totalItems} className="align-bottom" />)
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        <SaveFailed className="px-6 pt-5" />

        <AnimatePresence mode="wait">
          {items.length === 0 ? (
            <CartWithoutItems
              key="empty"
              delay={SHEET_CONTENT_DELAY}
              onNavigate={close}
              className="flex-1"
            />
          ) : (
            <motion.div
              key="filled"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <Reveal delay={SHEET_CONTENT_DELAY} className="border-border border-b px-6 py-5">
                <DeliveryProgress toFreeShipping={totals.toFreeShipping} />
              </Reveal>

              <ScrollArea className="min-h-0 flex-1">
                <ul className="px-6">
                  <AnimatePresence>
                    {items.map((item, index) => (
                      <CartRow
                        key={item.id}
                        item={item}
                        compact
                        delay={SHEET_CONTENT_DELAY + cascadeDelay(index, STAGGER)}
                        onNavigate={close}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              </ScrollArea>

              <div className="bg-surface p-6">
                <Reveal delay={SHEET_CONTENT_DELAY + STAGGER * 3} className="text-center">
                  <CartTotals totals={totals} className="text-left" />
                  <CheckoutLink
                    hasSoldOut={totals.hasSoldOut}
                    onClick={close}
                    className="mt-6 flex h-13 w-full"
                  />
                  <ButtonLink
                    href="/cart"
                    variant="text"
                    size="none"
                    onClick={close}
                    className="text-ink-muted decoration-ring mt-4 font-normal underline underline-offset-4"
                  >
                    View cart
                  </ButtonLink>
                </Reveal>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}
