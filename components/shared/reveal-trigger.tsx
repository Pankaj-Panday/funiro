"use client";

import { motion } from "motion/react";
import { createContext, type ReactNode, useContext } from "react";

import { REVEAL_VIEWPORT } from "@/constants/shared/motion.constants";

// Set by a RevealTrigger: its reveals follow its "visible" variant and start this many seconds late.
const RevealContext = createContext<{ delay: number } | null>(null);

const tags = { div: motion.div, li: motion.li, button: motion.button };

type RevealTriggerProps = {
  children: ReactNode;
  as?: keyof typeof tags;
  delay?: number;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<"button">, "children" | "className">;

// Watches its own, never clipped or moved, box and plays the Reveal, MaskReveal and ImageReveal
// inside it once. Renders the element itself, so it can be the grid or flex item.
export default function RevealTrigger({
  children,
  as = "div",
  delay = 0,
  className,
  ...rest
}: RevealTriggerProps) {
  const Tag = tags[as] as typeof motion.div;

  return (
    <RevealContext value={{ delay }}>
      <Tag
        initial="hidden"
        whileInView="visible"
        viewport={REVEAL_VIEWPORT}
        className={className}
        {...(rest as object)}
      >
        {children}
      </Tag>
    </RevealContext>
  );
}

// Inside a RevealTrigger a reveal follows it; on its own it watches itself.
export function useReveal(delay: number) {
  const trigger = useContext(RevealContext);

  return {
    delay: (trigger?.delay ?? 0) + delay,
    triggerProps: trigger
      ? {}
      : ({ initial: "hidden", whileInView: "visible", viewport: REVEAL_VIEWPORT } as const),
  };
}
