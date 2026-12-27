"use client";

import { useState } from "react";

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
  type AttributeFilter,
  dispatchLabel,
  dispatchOptions,
  type FacetCounts,
  getCategoryAttributes,
  offerFlags,
  ratingOptions,
  type ShopFilterOptions,
  toggleValue,
} from "@/lib/shop/shop-filters";
import { cn } from "@/lib/utils";

import PriceFilter from "./price-filter";
import { useShopFilters } from "./shop-filters-provider";

type Props = {
  options: ShopFilterOptions;
  facets: FacetCounts;
};

const sections = ["category", "room", "price", "rating", "dispatch", "colour", "offers"];

const optionClass = "flex h-10 cursor-pointer items-center gap-4 text-sm font-normal";

// Round mark for checkboxes and radios: a ring that fills with an ink dot when checked.
const markClass =
  "border-ring data-checked:border-ink data-checked:bg-background size-4 rounded-full data-checked:border-4 *:hidden";

const triggerClass = "items-center py-0 font-sans text-sm font-medium tracking-normal normal-case";
// Every group, the last one included, ends on a hairline.
const itemClass = "border-border border-b py-6";
const contentClass = "pt-4 pb-0";

function Count({ count }: { count: number }) {
  // Takes the label's colour: ink when the option can be picked, greyed out with it when not.
  return <span className="ml-auto tabular-nums">{count}</span>;
}

type CheckOptionProps = {
  label: string;
  // Undefined while the counts are still loading.
  count?: number;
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
      {count !== undefined && <Count count={count} />}
    </Label>
  );
}

export default function FilterGroups({ options, facets }: Props) {
  const { filters, update } = useShopFilters();

  const attributes = getCategoryAttributes(filters, options);
  // Yes/no details share one "Features" group; the others get a group each.
  const listAttributes = attributes.filter((attribute) => attribute.type !== "boolean");
  const features = attributes.filter((attribute) => attribute.type === "boolean");

  const toggleAttribute = (key: string, value: string) => {
    const values = toggleValue(filters.attributes[key] ?? [], value);
    update({ attributes: { ...filters.attributes, [key]: values } });
  };
  // Undefined until the server's counts for a newly picked category arrive, so the options don't
  // flash as empty and disabled.
  const attributeCount = (attribute: AttributeFilter, value: string) => {
    const counts = facets.attributes[attribute.key];
    return counts && (counts[value] ?? 0);
  };

  // Tracks the groups the user closed, so groups that appear later (a category's details) open.
  const [closed, setClosed] = useState<string[]>([]);
  const groups = [
    ...sections,
    ...listAttributes.map((attribute) => `attribute-${attribute.key}`),
    "features",
  ];

  return (
    <Accordion
      multiple
      value={groups.filter((group) => !closed.includes(group))}
      onValueChange={(open) => setClosed(groups.filter((group) => !open.includes(group)))}
    >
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

      {listAttributes.map((attribute) => (
        <AccordionItem
          key={attribute.key}
          value={`attribute-${attribute.key}`}
          className={itemClass}
        >
          <AccordionTrigger className={triggerClass}>{attribute.label}</AccordionTrigger>
          <AccordionContent className={contentClass}>
            {attribute.values.map((value) => (
              <CheckOption
                key={value}
                // "3" alone reads oddly under a heading, so numbers carry the unit: "3 seats".
                label={
                  attribute.type === "number" ? `${value} ${attribute.label.toLowerCase()}` : value
                }
                count={attributeCount(attribute, value)}
                checked={filters.attributes[attribute.key]?.includes(value) ?? false}
                onChange={() => toggleAttribute(attribute.key, value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>
      ))}

      {features.length > 0 && (
        <AccordionItem value="features" className={itemClass}>
          <AccordionTrigger className={triggerClass}>Features</AccordionTrigger>
          <AccordionContent className={contentClass}>
            {features.map((attribute) => (
              <CheckOption
                key={attribute.key}
                label={attribute.label}
                count={attributeCount(attribute, "true")}
                checked={filters.attributes[attribute.key]?.includes("true") ?? false}
                onChange={() => toggleAttribute(attribute.key, "true")}
              />
            ))}
          </AccordionContent>
        </AccordionItem>
      )}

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
          <ChoiceOptions
            choices={ratingOptions}
            value={filters.rating}
            counts={facets.rating}
            label={(rating) => `${rating.toFixed(1)} & up`}
            onChange={(rating) => update({ rating })}
          />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="dispatch" className={itemClass}>
        <AccordionTrigger className={triggerClass}>Dispatch</AccordionTrigger>
        <AccordionContent className={contentClass}>
          <ChoiceOptions
            choices={dispatchOptions}
            value={filters.dispatch}
            counts={facets.dispatch}
            label={dispatchLabel}
            onChange={(dispatch) => update({ dispatch })}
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
          {offerFlags.map(({ key, label }) => (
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

type ChoiceOptionsProps<T extends number> = {
  choices: readonly T[];
  value: T | null;
  counts: Record<T, number>;
  label: (choice: T) => string;
  onChange: (value: T | null) => void;
};

// One choice or "Any", each with its count: the rating and dispatch groups.
function ChoiceOptions<T extends number>({
  choices,
  value,
  counts,
  label,
  onChange,
}: ChoiceOptionsProps<T>) {
  return (
    <RadioGroup
      value={value === null ? "any" : String(value)}
      onValueChange={(picked) =>
        onChange(choices.find((choice) => String(choice) === picked) ?? null)
      }
      className="gap-0"
    >
      {choices.map((choice) => {
        const count = counts[choice];
        const disabled = count === 0 && value !== choice;

        return (
          <Label
            key={choice}
            className={cn(optionClass, disabled && "text-light cursor-not-allowed")}
          >
            <RadioGroupItem value={String(choice)} disabled={disabled} className={markClass} />
            {label(choice)}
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
