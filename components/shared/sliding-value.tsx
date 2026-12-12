"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { EASE_EXPO_OUT } from "@/constants/shared/motion.constants";
import { cn } from "@/lib/utils";

const slide = {
  enter: (direction: number) => ({ y: `${direction * 110}%`, opacity: 0 }),
  rest: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: `${direction * -110}%`, opacity: 0 }),
};

type Props = {
  value: number;
  format?: (value: number) => string;
  className?: string;
};

// A figure that rolls to its new value: upwards when it grows, downwards when it shrinks.
export default function SlidingValue({ value, format = String, className }: Props) {
  const [previous, setPrevious] = useState({ value, direction: 1 });

  if (value !== previous.value) {
    setPrevious({ value, direction: value > previous.value ? 1 : -1 });
  }

  return (
    // Old and new share one grid cell, so nothing around them moves while they swap.
    <span
      className={cn(
        "inline-grid justify-items-end whitespace-nowrap tabular-nums [clip-path:inset(-2px)] *:[grid-area:1/1]",
        className,
      )}
    >
      <AnimatePresence initial={false} custom={previous.direction}>
        <motion.span
          key={value}
          custom={previous.direction}
          variants={slide}
          initial="enter"
          animate="rest"
          exit="exit"
          transition={{ duration: 0.5, ease: EASE_EXPO_OUT }}
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
