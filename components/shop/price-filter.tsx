"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { PRICE_STEP, type ShopFilterOptions } from "@/lib/shop/shop-filters";
import { cn } from "@/lib/utils";

import { useShopFilters } from "./shop-filters-provider";

type Props = {
  options: ShopFilterOptions;
};

const wholeRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

type PriceFieldProps = {
  label: string;
  value: number;
  onCommit: (value: number) => void;
};

// Shows "₹6,000" at rest and the bare number while typing; commits on blur or Enter.
function PriceField({ label, value, onCommit }: PriceFieldProps) {
  const [text, setText] = useState<string | null>(null);

  function finish() {
    if (text === null) return;
    const parsed = Number(text.replace(/[^\d.]/g, ""));
    setText(null);
    if (text.trim() !== "" && Number.isFinite(parsed)) onCommit(parsed);
  }

  return (
    <label
      className={cn(
        "border-border flex h-10 min-w-0 flex-1 flex-col justify-center rounded-sm border px-3",
        "focus-within:border-ink transition-colors",
      )}
    >
      <span className="text-muted-foreground text-xs/tight">{label}</span>
      <Input
        aria-label={`${label === "Min" ? "Minimum" : "Maximum"} price`}
        inputMode="numeric"
        value={text ?? wholeRupees.format(value)}
        onFocus={() => setText(String(value))}
        onChange={(event) => setText(event.target.value)}
        onBlur={finish}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="text-ink h-auto rounded-none border-0 bg-transparent p-0 text-sm tabular-nums focus-visible:ring-0 dark:bg-transparent"
      />
    </label>
  );
}

// Fields follow the thumbs while dragging; the URL only changes on release.
export default function PriceFilter({ options }: Props) {
  const { filters, update } = useShopFilters();
  const [draft, setDraft] = useState<number[] | null>(null);

  const [min, max] = draft ?? [
    filters.minPrice ?? options.minPrice,
    filters.maxPrice ?? options.maxPrice,
  ];

  function apply(low: number, high: number) {
    setDraft(null);
    update({
      minPrice: low > options.minPrice ? low : null,
      maxPrice: high < options.maxPrice ? high : null,
    });
  }

  function commit(value: number | readonly number[]) {
    if (typeof value === "number") return;
    apply(value[0], value[1]);
  }

  const snap = (value: number) =>
    Math.min(
      options.maxPrice,
      Math.max(
        options.minPrice,
        options.minPrice + Math.round((value - options.minPrice) / PRICE_STEP) * PRICE_STEP,
      ),
    );

  function commitMin(value: number) {
    apply(Math.min(snap(value), max - PRICE_STEP), max);
  }

  function commitMax(value: number) {
    apply(min, Math.max(snap(value), min + PRICE_STEP));
  }

  return (
    <div className="px-2.5 pt-1 pb-3">
      <Slider
        aria-label="Price range"
        min={options.minPrice}
        max={options.maxPrice}
        step={PRICE_STEP}
        minStepsBetweenValues={1}
        value={[min, max]}
        onValueChange={(value) => Array.isArray(value) && setDraft(value)}
        onValueCommitted={commit}
      />
      <div className="mt-4 flex items-center gap-2">
        <PriceField label="Min" value={min} onCommit={commitMin} />
        <span className="text-muted-foreground">–</span>
        <PriceField label="Max" value={max} onCommit={commitMax} />
      </div>
    </div>
  );
}
