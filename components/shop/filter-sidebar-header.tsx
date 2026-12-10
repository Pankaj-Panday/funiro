"use client";

import { Button } from "@/components/ui/button";
import { clearedFilters, countActiveFilters } from "@/lib/shop/shop-filters";

import { useShopFilters } from "./shop-filters-provider";

// Same height as the toolbar on the right, so the two hairlines line up.
export default function FilterSidebarHeader() {
  const { filters, update } = useShopFilters();

  return (
    <div className="border-border flex h-16 items-center justify-between border-b">
      <h2 className="font-sans text-xs font-medium tracking-widest uppercase">Filter</h2>
      {countActiveFilters(filters) > 0 && (
        <Button
          type="button"
          variant="text"
          size="none"
          onClick={() => update(clearedFilters(filters))}
          className="text-ink-muted text-sm underline underline-offset-4"
        >
          Clear all
        </Button>
      )}
    </div>
  );
}
