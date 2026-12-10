import type { ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Props<T> = {
  label: string;
  value: T | null;
  items: readonly { label: string; value: T | null }[];
  onChange: (value: T | null) => void;
  // Shown before the value (muted).
  prefix?: ReactNode;
  className?: string;
};

export default function FilterSelect<T extends string | number>({
  label,
  value,
  items,
  onChange,
  prefix,
  className,
}: Props<T>) {
  return (
    <Select items={items} value={value} onValueChange={onChange} modal={false}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          "bg-background border-border data-placeholder:text-foreground data-popup-open:border-ink hover:border-ink cursor-pointer rounded-sm px-4 text-sm transition-colors data-[size=default]:h-10",
          className,
        )}
      >
        {prefix}
        <SelectValue className="flex-none" />
      </SelectTrigger>

      <SelectContent
        alignItemWithTrigger={false}
        className="border-border rounded-sm border p-1.5 shadow-sm ring-0"
      >
        {items.map((item) => (
          <SelectItem
            key={item.label}
            value={item.value}
            className="hover:bg-surface focus:bg-surface data-highlighted:bg-surface [&_svg]:text-primary cursor-pointer rounded-xs py-2.5 pr-9 pl-3 text-sm transition-colors"
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
