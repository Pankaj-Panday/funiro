"use client";

import { motion } from "motion/react";
import { type RefObject, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { DURATION, EASE_EXPO_OUT } from "@/constants/shared/motion.constants";

type Props = {
  name: string;
  summary: string;
  // The main Add to cart button: the bar appears once it has scrolled up past the header.
  targetRef: RefObject<HTMLElement | null>;
  outOfStock: boolean;
  onAdd: () => void;
};

export default function ProductStickyBar({ name, summary, targetRef, outOfStock, onAdd }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    // A scroll check, not an IntersectionObserver: a jump (like the reviews link) can skip past
    // the button without it ever intersecting, so the observer would never fire.
    const update = () => {
      const header = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--header-height"),
      );
      setShow(target.getBoundingClientRect().bottom < header);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [targetRef]);

  return (
    <motion.div
      initial={{ y: "101%" }}
      animate={{ y: show ? 0 : "101%" }}
      transition={{ duration: DURATION.text * 0.55, ease: EASE_EXPO_OUT }}
      inert={!show}
      className="bg-background border-border fixed inset-x-0 bottom-0 z-30 border-t lg:hidden"
    >
      <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 pt-3 pb-4">
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-base">{name}</p>
          <p className="text-muted-foreground truncate text-xs tabular-nums">{summary}</p>
        </div>
        <Button disabled={outOfStock} onClick={onAdd} className="h-11 px-6">
          {outOfStock ? "Out of stock" : "Add to cart"}
        </Button>
      </div>
    </motion.div>
  );
}
