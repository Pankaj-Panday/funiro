"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef } from "react";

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
// The badge waits for the bar to reach the end.
const TICK_DELAY = 0.8;

type Props = {
  toFreeShipping: number;
  className?: string;
};

// How close the cart is to free delivery: once it is earned, a check badge pops up at the end of the bar.
export default function DeliveryProgress({ toFreeShipping, className }: Props) {
  const isFree = toFreeShipping === 0;
  const percent = 100 - (toFreeShipping / FREE_SHIPPING_THRESHOLD) * 100;
  // The bar starts empty and fills once it is on screen, so the badge always arrives at the end of a run.
  const barRef = useRef<HTMLDivElement>(null);
  const inView = useInView(barRef, { once: true, amount: "all" });

  return (
    <Progress value={inView ? percent : 0} className={className}>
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

      <div ref={barRef} className="relative mt-3">
        <ProgressTrack className="bg-ink/10">
          <ProgressIndicator className="bg-success-bright duration-900" />
        </ProgressTrack>

        {/* Sits on the finish line, so the bar keeps its full width while the badge is away. */}
        <AnimatePresence initial={false}>
          {isFree && inView && (
            <motion.svg
              key="badge"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
              className="absolute top-1/2 -right-1 -mt-3.5 size-7"
              initial={{ opacity: 0, scale: 0, y: 0, rotate: -20 }}
              animate={{
                opacity: 1,
                scale: [0, 1.35, 0.9, 1.05, 1],
                y: [0, -14, 0, -3, 0],
                rotate: [-20, 10, -4, 0, 0],
              }}
              exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
              transition={{
                delay: TICK_DELAY,
                duration: 0.7,
                times: [0, 0.35, 0.6, 0.8, 1],
                ease: "easeOut",
                opacity: { delay: TICK_DELAY, duration: 0.15 },
              }}
            >
              <circle cx="12" cy="12" r="12" className="fill-success-bright" />
              <motion.path
                d={CHECK_PATH}
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-primary-foreground"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: TICK_DELAY + 0.3, duration: 0.4, ease: EASE_EXPO_OUT }}
              />
            </motion.svg>
          )}
        </AnimatePresence>
      </div>
    </Progress>
  );
}
