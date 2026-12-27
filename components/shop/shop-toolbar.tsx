"use client";

import { ArrowUpDown } from "lucide-react";

import {
  countActiveFilters,
  type FacetCounts,
  type ShopFilterOptions,
  sortOptions,
} from "@/lib/shop/shop-filters";

import ActiveFilterChips from "./active-filter-chips";
import FilterSelect from "./filter-select";
import FilterSheet from "./filter-sheet";
import { useShopFilters } from "./shop-filters-provider";

type Props = {
  options: ShopFilterOptions;
  facets: FacetCounts;
  total: number;
  from: number;
  to: number;
};

export default function ShopToolbar({ options, facets, total, from, to }: Props) {
  const { filters, update } = useShopFilters();

  const summary =
    total > 0
      ? `Showing ${from}–${to} of ${total} ${total === 1 ? "product" : "products"}`
      : "No products";

  return (
    <div className="mb-8">
      <div className="border-border lg:flex lg:h-16 lg:items-center lg:justify-between lg:border-b">
        <p className="text-muted-foreground hidden text-xs tracking-widest uppercase lg:block">
          {summary}
        </p>

        <div className="border-border divide-border grid grid-cols-2 divide-x overflow-hidden rounded-sm border lg:contents">
          <div className="lg:hidden">
            <FilterSheet options={options} facets={facets} total={total} />
          </div>
          <FilterSelect
            label="Sort products"
            className="w-full justify-center gap-2 rounded-none border-0 data-[size=default]:h-12 lg:w-auto lg:justify-between lg:gap-4 lg:rounded-sm lg:border lg:data-[size=default]:h-10 max-lg:[&>svg:last-child]:hidden"
            value={filters.sort}
            items={[{ label: "Recommended", value: null }, ...sortOptions]}
            onChange={(sort) => update({ sort })}
            prefix={
              <>
                <ArrowUpDown className="lg:hidden" />
                <span className="text-muted-foreground hidden lg:inline">Sort by</span>
              </>
            }
          />
        </div>
      </div>

      <p className="text-muted-foreground mt-4 text-sm lg:hidden">{summary}</p>

      {countActiveFilters(filters) > 0 && (
        <div className="mt-6 hidden lg:block">
          <ActiveFilterChips options={options} />
        </div>
      )}
    </div>
  );
}
