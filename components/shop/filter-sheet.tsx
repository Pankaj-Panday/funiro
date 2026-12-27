"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  clearedFilters,
  countActiveFilters,
  type FacetCounts,
  type ShopFilterOptions,
} from "@/lib/shop/shop-filters";

import ActiveFilterChips from "./active-filter-chips";
import FilterGroups from "./filter-groups";
import { useShopFilters } from "./shop-filters-provider";

type Props = {
  options: ShopFilterOptions;
  facets: FacetCounts;
  total: number;
};

// Below lg the sidebar becomes this sheet. Filters still apply live; the footer just closes it.
export default function FilterSheet({ options, facets, total }: Props) {
  const [open, setOpen] = useState(false);
  const { filters, update } = useShopFilters();
  const activeCount = countActiveFilters(filters);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button type="button" variant="text" className="h-12 w-full gap-2 rounded-none px-4" />
        }
      >
        <SlidersHorizontal />
        Filters{activeCount > 0 && ` · ${activeCount}`}
      </SheetTrigger>

      <SheetContent
        side="left"
        // A focused task, so it covers the site header too (the menu sheet stays below it).
        overlayClassName="z-55"
        className="z-60 gap-0"
      >
        <SheetHeader className="border-border border-b px-6 py-4">
          <SheetTitle className="text-subheading font-serif">Filters</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-2">
          {activeCount > 0 && (
            <div className="border-border border-b py-4">
              <ActiveFilterChips options={options} />
            </div>
          )}
          <FilterGroups options={options} facets={facets} />
        </div>

        <SheetFooter className="border-border bg-popover flex-row items-center gap-4 border-t px-6 py-4">
          <Button
            type="button"
            variant="text"
            size="none"
            disabled={activeCount === 0}
            onClick={() => update(clearedFilters(filters))}
            className="text-ink-muted text-sm underline underline-offset-4"
          >
            Clear all
          </Button>
          <Button type="button" onClick={() => setOpen(false)} className="h-12 flex-1">
            Show {total} {total === 1 ? "product" : "products"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
