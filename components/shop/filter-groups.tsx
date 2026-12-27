"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  type FacetCounts,
  ratingOptions,
  type ShopFilterOptions,
  type ShopFilters,
  toggleValue,
} from "@/lib/shop/shop-filters";
import { cn } from "@/lib/utils";

import PriceFilter from "./price-filter";
import { useShopFilters } from "./shop-filters-provider";

type Props = {
  options: ShopFilterOptions;
  facets: FacetCounts;
};

type FlagKey = "onSale" | "isNew" | "inStock";

const flags: { key: FlagKey; label: string }[] = [
  { key: "onSale", label: "On sale" },
  { key: "isNew", label: "New arrivals" },
  { key: "inStock", label: "In stock" },
];

const sections = ["category", "room", "price", "rating", "colour", "offers"];

const optionClass = "flex h-10 cursor-pointer items-center gap-4 text-sm font-normal";

// Round mark for checkboxes and radios: a ring that fills with an ink dot when checked.
const markClass =
  "border-ring data-checked:border-ink data-checked:bg-background size-4 rounded-full data-checked:border-4 *:hidden";

const triggerClass = "items-center py-0 font-sans text-sm font-medium tracking-normal normal-case";
// Every group, the last one included, ends on a hairline.
const itemClass = "border-border border-b py-6";
const contentClass = "pt-4 pb-0";

function Count({ count }: { count: number }) {
  return <span className="text-muted-foreground ml-auto tabular-nums">{count}</span>;
}

type CheckOptionProps = {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
};

// An option with nothing to show is greyed out, unless it is checked, so it can still be undone.
function CheckOption({ label, count, checked, onChange }: CheckOptionProps) {
  const disabled = count === 0 && !checked;

  return (
    <Label className={cn(optionClass, disabled && "text-light cursor-not-allowed")}>
      <Checkbox
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        className={markClass}
      />
      {label}
      <Count count={count} />
    </Label>
  );
}

export default function FilterGroups({ options, facets }: Props) {
  const { filters, update } = useShopFilters();

  return (
    <Accordion multiple defaultValue={sections}>
      <AccordionItem value="category" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Category</AccordionTrigger>
        <AccordionContent className={contentClass}>
          {options.categories.map((category) => (
            <CheckOption
              key={category}
              label={category}
              count={facets.categories[category] ?? 0}
              checked={filters.categories.includes(category)}
              onChange={() => update({ categories: toggleValue(filters.categories, category) })}
            />
          ))}
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="room" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Room</AccordionTrigger>
        <AccordionContent className={contentClass}>
          {options.rooms.map((room) => (
            <CheckOption
              key={room.slug}
              label={room.name}
              count={facets.rooms[room.slug] ?? 0}
              checked={filters.rooms.includes(room.slug)}
              onChange={() => update({ rooms: toggleValue(filters.rooms, room.slug) })}
            />
          ))}
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="price" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Price</AccordionTrigger>
        <AccordionContent className={contentClass}>
          <PriceFilter options={options} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="rating" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Rating</AccordionTrigger>
        <AccordionContent className={contentClass}>
          <RatingOptions
            filters={filters}
            facets={facets}
            onChange={(rating) => update({ rating })}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="colour" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Colour</AccordionTrigger>
        <AccordionContent className={contentClass}>
          <div className="grid grid-cols-3 gap-x-2 gap-y-4 pb-1">
            {options.colors.map(({ family, hex }) => {
              const count = facets.colors[family] ?? 0;
              const selected = filters.colors.includes(family);

              return (
                <button
                  key={family}
                  type="button"
                  title={`${family} (${count})`}
                  aria-label={`Colour ${family}, ${count} ${count === 1 ? "product" : "products"}`}
                  aria-pressed={selected}
                  disabled={count === 0 && !selected}
                  onClick={() => update({ colors: toggleValue(filters.colors, family) })}
                  className={cn(
                    "text-muted-foreground flex cursor-pointer flex-col items-center gap-2 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30",
                    selected && "text-ink",
                  )}
                >
                  <span
                    style={{ backgroundColor: hex }}
                    className={cn(
                      "border-border size-8 rounded-full border transition-shadow",
                      selected && "ring-ink ring-offset-background ring-1 ring-offset-2",
                    )}
                  />
                  {family}
                </button>
              );
            })}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="offers" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Offers &amp; availability</AccordionTrigger>
        <AccordionContent className={contentClass}>
          {flags.map(({ key, label }) => (
            <CheckOption
              key={key}
              label={label}
              count={facets[key]}
              checked={filters[key]}
              onChange={() => update({ [key]: !filters[key] })}
            />
          ))}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

type RatingOptionsProps = {
  filters: ShopFilters;
  facets: FacetCounts;
  onChange: (rating: ShopFilters["rating"]) => void;
};

function RatingOptions({ filters, facets, onChange }: RatingOptionsProps) {
  return (
    <RadioGroup
      value={filters.rating === null ? "any" : String(filters.rating)}
      onValueChange={(value) =>
        onChange(ratingOptions.find((rating) => String(rating) === value) ?? null)
      }
      className="gap-0"
    >
      {ratingOptions.map((rating) => {
        const count = facets.rating[rating];
        const disabled = count === 0 && filters.rating !== rating;

        return (
          <Label
            key={rating}
            className={cn(optionClass, disabled && "text-light cursor-not-allowed")}
          >
            <RadioGroupItem value={String(rating)} disabled={disabled} className={markClass} />
            {rating.toFixed(1)} &amp; up
            <Count count={count} />
          </Label>
        );
      })}
      <Label className={optionClass}>
        <RadioGroupItem value="any" className={markClass} />
        Any
      </Label>
    </RadioGroup>
  );
}
