"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useShopFilters } from "./shop-filters-provider";

// Dims the results while new ones load, so a filter change feels immediate.
export default function ShopResults({ children }: { children: ReactNode }) {
  const { isPending } = useShopFilters();

  return (
    <div
      aria-busy={isPending}
      className={cn("transition-opacity duration-300", isPending && "opacity-60")}
    >
      {children}
    </div>
  );
}
