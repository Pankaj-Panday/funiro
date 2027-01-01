"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { type FieldErrors, useForm } from "react-hook-form";

import CartWithoutItems from "@/components/cart/cart-without-items";
import LoweredNote from "@/components/cart/lowered-note";
import MaskReveal from "@/components/shared/mask-reveal";
import Reveal from "@/components/shared/reveal";
import TotalBar from "@/components/shared/total-bar";
import { Accordion } from "@/components/ui/accordion";
import { Button, ButtonLink } from "@/components/ui/button";
import { type CheckoutSectionId, checkoutSections } from "@/constants/checkout/checkout.constants";
import { AFTER_HEADING } from "@/constants/shared/motion.constants";
import { useCartRefresh } from "@/hooks/use-cart-refresh";
import { useHydrated } from "@/hooks/use-hydrated";
import { useLoweredNotes } from "@/hooks/use-lowered-notes";
import { useCart } from "@/lib/cart/cart-store";
import { getCartTotals } from "@/lib/cart/cart-totals";
import { checkoutSchema, type CheckoutValues } from "@/lib/checkout/checkout-schema";
import { summarizeAddress, summarizeContact } from "@/lib/checkout/checkout-summary";

import AddressFields from "./address-fields";
import CheckoutSection from "./checkout-section";
import ContactFields from "./contact-fields";
import OrderPlaced, { type PlacedOrder } from "./order-placed";
import OrderSummary from "./order-summary";
import OrderSummaryToggle from "./order-summary-toggle";
import PaymentOptions from "./payment-options";
import PrivacyNote from "./privacy-note";

const defaultValues: CheckoutValues = {
  fullName: "",
  mobile: "",
  email: "",
  building: "",
  area: "",
  landmark: "",
  pincode: "",
  city: "",
  state: "",
  paymentMethod: "card",
};

// Roughly how long a closed section takes to open.
const OPEN_MS = 750;

// Brings a section under the sticky header, unless it is already comfortably in view.
function scrollToSection(id: CheckoutSectionId) {
  const element = document.getElementById(`checkout-${id}`);
  if (!element) return;

  const { top } = element.getBoundingClientRect();
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop);
  if (top >= margin && top <= window.innerHeight * 0.5) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export default function CheckoutContents() {
  const hydrated = useHydrated();
  const items = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clear);
  useCartRefresh();
  useLoweredNotes();
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [open, setOpen] = useState<CheckoutSectionId[]>(checkoutSections.map(({ id }) => id));

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues,
    mode: "onTouched",
  });

  const totals = getCartTotals(items);
  const values = form.getValues();
  const summaries: Partial<Record<CheckoutSectionId, string>> = {
    contact: summarizeContact(values),
    delivery: summarizeAddress(values),
  };

  // Phase 2 sends this to the server, which recalculates prices and takes payment.
  function onSubmit(submitted: CheckoutValues) {
    // Enter in a field submits even with the Place order button gone.
    if (totals.hasSoldOut) return;

    setPlacedOrder({
      firstName: submitted.fullName.trim().split(/\s+/)[0],
      email: submitted.email.trim(),
      items,
      totals,
    });
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onInvalid(errors: FieldErrors<CheckoutValues>) {
    const withErrors = checkoutSections.filter((section) =>
      section.fields.some((name) => errors[name]),
    );
    if (withErrors.length === 0) return;

    const first = withErrors[0].id;
    const wasClosed = !open.includes(first);
    setOpen((current) => [
      ...current,
      ...withErrors.map(({ id }) => id).filter((id) => !current.includes(id)),
    ]);
    // A closed section needs its panel open before there is anything to scroll to.
    if (wasClosed) setTimeout(() => scrollToSection(first), OPEN_MS);
    else scrollToSection(first);
  }

  const view = placedOrder ? "placed" : items.length === 0 ? "empty" : "filled";

  return (
    <section className="min-h-130 pt-10">
      {/* The saved cart only exists in the browser, so wait for it instead of flashing an empty one. */}
      {hydrated && (
        <AnimatePresence mode="wait">
          <motion.div key={view} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {view === "placed" && placedOrder && <OrderPlaced order={placedOrder} />}

            {view === "empty" && (
              <div className="content-container">
                <CartWithoutItems className="bg-surface min-h-130" />
              </div>
            )}

            {view === "filled" && (
              <>
                <div className="content-container lg:pb-20">
                  <div className="pb-8 lg:pb-10">
                    <MaskReveal as="h1" className="text-heading font-medium">
                      Checkout
                    </MaskReveal>
                    <Reveal
                      as="p"
                      delay={AFTER_HEADING}
                      className="text-muted-foreground mt-3 text-xs tracking-widest uppercase"
                    >
                      Contact · Delivery · Payment
                    </Reveal>
                    {/* Outside the order summary, which is collapsed below lg. */}
                    {items.map((item) => (
                      <LoweredNote key={item.id} item={item} delay={AFTER_HEADING} showName />
                    ))}
                  </div>

                  <form
                    id="checkout-form"
                    onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                    noValidate
                    className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-16"
                  >
                    <div>
                      <OrderSummaryToggle items={items} totals={totals} />

                      <Accordion
                        multiple
                        value={open}
                        onValueChange={(value) => setOpen(value as CheckoutSectionId[])}
                        className="border-border border-b"
                      >
                        {checkoutSections.map((section, index) => (
                          <CheckoutSection
                            key={section.id}
                            section={section}
                            index={index}
                            summary={open.includes(section.id) ? undefined : summaries[section.id]}
                          >
                            {section.id === "contact" && <ContactFields control={form.control} />}
                            {section.id === "delivery" && <AddressFields control={form.control} />}
                            {section.id === "payment" && (
                              <>
                                <PaymentOptions control={form.control} />
                                {/* Below lg the summary card, which has this note, is hidden. */}
                                <PrivacyNote className="mt-8 lg:hidden" />
                              </>
                            )}
                          </CheckoutSection>
                        ))}
                      </Accordion>
                    </div>

                    <OrderSummary
                      items={items}
                      totals={totals}
                      submitting={form.formState.isSubmitting}
                    />
                  </form>
                </div>

                <TotalBar total={totals.total}>
                  {totals.hasSoldOut ? (
                    <ButtonLink href="/cart" className="h-13 flex-1 text-center whitespace-normal">
                      Review your cart
                    </ButtonLink>
                  ) : (
                    // The bar sits outside the form, so the button names it.
                    <Button
                      type="submit"
                      form="checkout-form"
                      disabled={form.formState.isSubmitting}
                      className="h-13 flex-1"
                    >
                      Place order
                    </Button>
                  )}
                </TotalBar>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
