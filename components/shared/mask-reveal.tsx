"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE_EXPO_OUT, MASK_CLASS } from "@/constants/shared/motion.constants";

import { useReveal } from "./reveal-trigger";

const tags = { h1: motion.h1, h2: motion.h2, h3: motion.h3 };

type MaskRevealProps = {
  children: ReactNode;
  as?: keyof typeof tags;
  delay?: number;
  className?: string;
};

// A heading whose text slides up from behind a line mask. The heading itself is the observed box;
// the mask sits inside it, so the clip never hides it from the IntersectionObserver.
export default function MaskReveal({ children, as = "h2", delay = 0, className }: MaskRevealProps) {
  const Tag = tags[as];
  const reveal = useReveal(delay);
  const transition = { duration: DURATION.text, delay: reveal.delay, ease: EASE_EXPO_OUT };

  return (
    <Tag {...reveal.triggerProps} className={className}>
      <span className={MASK_CLASS}>
        <motion.span
          className="block"
          // No reduced-motion branch here: it would change the server-rendered hidden state and
          // break hydration. MotionConfig reducedMotion="user" already makes the y move instant.
          variants={{
            hidden: { y: "110%" },
            visible: { y: 0, transition },
          }}
        >
          {children}
        </motion.span>
      </span>
    </Tag>
  );
}
