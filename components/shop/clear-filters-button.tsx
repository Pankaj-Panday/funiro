"use client";

import { Button } from "@/components/ui/button";
import { clearedFilters } from "@/lib/shop/shop-filters";

import { useShopFilters } from "./shop-filters-provider";

export default function ClearFiltersButton() {
  const { filters, update } = useShopFilters();

  return (
    <Button type="button" onClick={() => update(clearedFilters(filters))}>
      Clear all filters
    </Button>
  );
}
