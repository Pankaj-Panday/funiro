"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE_EXPO_OUT } from "@/constants/shared/motion.constants";

import { useReveal } from "./reveal-trigger";

const hiddenClip = {
  bottom: "inset(100% 0% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
};
const openClip = "inset(0% 0% 0% 0%)";

type ImageRevealProps = {
  // The photo (or stacked photos), scaled down into place as the frame opens.
  image: ReactNode;
  // Overlays inside the frame that open with it but don't scale.
  children?: ReactNode;
  from?: keyof typeof hiddenClip;
  delay?: number;
  className?: string;
};

// A curtain reveal: the frame un-clips while the photo inside settles. Must sit inside a
// RevealTrigger, because a clipped element can't watch itself come into view. The scale lives on
// a wrapper so it never fights a hover zoom on the image.
export default function ImageReveal({
  image,
  children,
  from = "bottom",
  delay = 0,
  className,
}: ImageRevealProps) {
  const reveal = useReveal(delay);
  const reduceMotion = useReducedMotion();
  const ease = EASE_EXPO_OUT;

  return (
    <motion.div
      variants={{
        // The hidden state must not depend on reduced motion (it is server-rendered); only the
        // duration does, so reduced-motion users get the frame opened instantly.
        hidden: { clipPath: hiddenClip[from] },
        visible: {
          clipPath: openClip,
          // Any clip-path makes a stacking context, which would sink overlays like the wishlist
          // button below the card's full-size link.
          transitionEnd: { clipPath: "none" },
          transition: { duration: reduceMotion ? 0 : DURATION.image, delay: reveal.delay, ease },
        },
      }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: { scale: 1.18 },
          visible: {
            scale: 1,
            transition: { duration: DURATION.imageSettle, delay: reveal.delay, ease },
          },
        }}
        className="absolute inset-0"
      >
        {image}
      </motion.div>

      {children}
    </motion.div>
  );
}
