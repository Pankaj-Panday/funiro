import { AnimatePresence, motion } from "motion/react";

import { formatPrice } from "@/components/shared/format-price";
import SlidingValue from "@/components/shared/sliding-value";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/components/ui/progress";
import { FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";
import { EASE_EXPO_OUT } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";

const CHECK_PATH = "m7 12.5 3.5 3.5 6.5-7.5";
// The tick waits for the bar to reach it.
const TICK_DELAY = 0.5;

type Props = {
  toFreeShipping: number;
  className?: string;
};

// How close the cart is to free delivery: the bar runs towards a check that ticks once it is earned.
export default function DeliveryProgress({ toFreeShipping, className }: Props) {
  const isFree = toFreeShipping === 0;
  const percent = 100 - (toFreeShipping / FREE_SHIPPING_THRESHOLD) * 100;

  return (
    <Progress value={percent} className={className}>
      <ProgressLabel className="block">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isFree ? "free" : "paid"}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_EXPO_OUT }}
            className={cn("block", isFree && "text-success font-medium")}
          >
            {isFree ? (
              "Your order gets free delivery"
            ) : (
              <>
                Add{" "}
                <SlidingValue
                  value={toFreeShipping}
                  format={formatPrice}
                  className="align-bottom font-medium"
                />{" "}
                more to get free delivery
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </ProgressLabel>

      <div className="mt-3 flex items-center gap-2">
        <ProgressTrack className="bg-ink/10">
          <ProgressIndicator className="bg-success duration-900" />
        </ProgressTrack>

        <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-6 shrink-0">
          <circle cx="12" cy="12" r="11" strokeWidth="1.5" className="stroke-ink/20" />
          <path d={CHECK_PATH} strokeWidth="1.75" className="stroke-ink/30" />
          <motion.circle
            cx="12"
            cy="12"
            r="12"
            className="fill-success"
            initial={{ scale: 0 }}
            animate={{ scale: isFree ? 1 : 0 }}
            transition={{ duration: 0.5, delay: isFree ? TICK_DELAY : 0, ease: EASE_EXPO_OUT }}
          />
          <motion.path
            d={CHECK_PATH}
            strokeWidth="2"
            className="stroke-primary-foreground"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: isFree ? 1 : 0, opacity: isFree ? 1 : 0 }}
            transition={{
              duration: isFree ? 0.5 : 0.15,
              delay: isFree ? TICK_DELAY + 0.2 : 0,
              ease: EASE_EXPO_OUT,
            }}
          />
        </svg>
      </div>
    </Progress>
  );
}
