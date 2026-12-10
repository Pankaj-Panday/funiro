"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useTransition,
} from "react";

import { type ShopFilters, toShopQuery, withChanges } from "@/lib/shop/shop-filters";

type ShopFiltersContext = {
  filters: ShopFilters;
  update: (changes: Partial<ShopFilters>) => void;
  isPending: boolean;
};

const Context = createContext<ShopFiltersContext | null>(null);

type Props = {
  filters: ShopFilters;
  children: ReactNode;
};

// Holds the filters the URL asked for, shows changes at once, and sends them to the URL.
export default function ShopFiltersProvider({ filters, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [optimisticFilters, setOptimisticFilters] = useOptimistic(filters);

  // Debounced callers hold an older render, so they read the latest filters from a ref.
  const latestFilters = useRef(filters);
  useEffect(() => {
    latestFilters.current = optimisticFilters;
  }, [optimisticFilters]);

  function update(changes: Partial<ShopFilters>) {
    const next = withChanges(latestFilters.current, changes);
    latestFilters.current = next;

    startTransition(() => {
      setOptimisticFilters(next);
      // push, not replace: each change is its own history entry, so Back undoes it.
      router.push(`${pathname}${toShopQuery(next)}`, { scroll: false });
    });
  }

  return <Context value={{ filters: optimisticFilters, update, isPending }}>{children}</Context>;
}

export function useShopFilters() {
  const context = useContext(Context);
  if (!context) throw new Error("useShopFilters must be used inside ShopFiltersProvider");
  return context;
}
