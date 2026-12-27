"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { formatPrice } from "@/components/shared/format-price";
import { EASE_EXPO_OUT } from "@/constants/shared/motion.constants";
import { getActiveFilterChips, type ShopFilterOptions } from "@/lib/shop/shop-filters";

import { useShopFilters } from "./shop-filters-provider";

const transition = { duration: 0.3, ease: EASE_EXPO_OUT };

type Props = {
  // For the room names: the URL holds room slugs.
  options: ShopFilterOptions;
};

export default function ActiveFilterChips({ options }: Props) {
  const { filters, update } = useShopFilters();
  const chips = getActiveFilterChips(filters, options, formatPrice);

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      <AnimatePresence initial={false} mode="popLayout">
        {chips.map((chip) => (
          <motion.li
            key={chip.key}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={transition}
          >
            <button
              type="button"
              onClick={() => update(chip.remove)}
              aria-label={chip.ariaLabel}
              className="bg-cream-light border-border hover:border-primary hover:text-primary flex h-8 cursor-pointer items-center gap-2 rounded-full border pr-2 pl-4 text-sm transition-colors"
            >
              {chip.label}
              <X className="text-muted-foreground size-4" />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
