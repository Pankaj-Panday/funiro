import { Minus, Plus } from "lucide-react";

import SlidingValue from "@/components/shared/sliding-value";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  // Names the product in the buttons' aria-labels.
  label: string;
  className?: string;
};

const stepClass = "h-full w-10 rounded-none";

export default function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "border-border flex h-11 items-center overflow-hidden rounded-sm border lg:h-10",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="none"
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={stepClass}
      >
        <Minus className="size-3.5" />
      </Button>
      <SlidingValue value={value} className="min-w-8 justify-items-center text-sm" />
      <Button
        variant="ghost"
        size="none"
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={stepClass}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
