import { motion } from "motion/react";

import { formatPrice } from "@/components/shared/format-price";
import SlidingValue from "@/components/shared/sliding-value";
import { ButtonLink } from "@/components/ui/button";
import { DURATION, EASE_EXPO_OUT } from "@/constants/shared/motion.constants";

type Props = {
  total: number;
};

// Keeps the total and Check out in reach below lg. Sticky rather than fixed, so it settles under
// the summary instead of covering the footer.
export default function CartCheckoutBar({ total }: Props) {
  return (
    <motion.div
      initial={{ y: "100%", opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: DURATION.text, delay: 0.4, ease: EASE_EXPO_OUT }}
      className="bg-background border-border sticky bottom-0 z-30 mt-8 border-y lg:hidden"
    >
      <div className="content-container flex items-center gap-6 py-4">
        <div>
          <p className="text-muted-foreground text-xs">Total</p>
          <SlidingValue
            value={total}
            format={formatPrice}
            className="text-subheading/tight justify-items-start font-serif font-medium"
          />
        </div>
        <ButtonLink href="/checkout" className="h-13 flex-1">
          Check out
        </ButtonLink>
      </div>
    </motion.div>
  );
}
