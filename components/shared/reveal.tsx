"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE_EXPO_OUT } from "@/constants/shared/motion.constants";

import { useReveal } from "./reveal-trigger";

const tags = { div: motion.div, p: motion.p };

type RevealProps = {
  children: ReactNode;
  as?: keyof typeof tags;
  delay?: number;
  className?: string;
};

// Fades its content up a little. MotionConfig drops the rise for reduced motion, leaving the fade.
export default function Reveal({ children, as = "div", delay = 0, className }: RevealProps) {
  const Tag = tags[as];
  const reveal = useReveal(delay);

  return (
    <Tag
      {...reveal.triggerProps}
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: DURATION.text, delay: reveal.delay, ease: EASE_EXPO_OUT },
        },
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}
