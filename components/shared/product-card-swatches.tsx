import { cn } from "@/lib/utils";
import type { ProductCardColor } from "@/types/product/catalog.types";

const MAX_SWATCHES = 5;

type Props = {
  colors: ProductCardColor[];
  // Ringed when the shop is filtered by colour, so the card shows why it matched.
  highlighted: string | null;
};

// Not clickable: the whole card is one link.
export default function ProductCardSwatches({ colors, highlighted }: Props) {
  const swatches = colors.slice(0, MAX_SWATCHES);
  // A highlighted colour past the cut-off takes the last slot, so it is never hidden in "+N".
  const highlightedColor = colors.find((color) => color.name === highlighted);
  if (highlightedColor && !swatches.includes(highlightedColor)) {
    swatches[MAX_SWATCHES - 1] = highlightedColor;
  }
  const hiddenCount = colors.length - swatches.length;

  return (
    <div className="mb-2 flex items-center gap-1.5">
      <span className="sr-only">
        {colors.length} {colors.length === 1 ? "colour" : "colours"}
      </span>
      {swatches.map((color) => (
        <span
          key={color.name}
          aria-hidden
          style={{ backgroundColor: color.hex }}
          className={cn(
            "border-border size-3 rounded-full border",
            color.name === highlighted && "ring-ink ring-offset-background ring-1 ring-offset-2",
          )}
        />
      ))}
      {hiddenCount > 0 && (
        <span aria-hidden className="text-muted-foreground text-xs tabular-nums">
          +{hiddenCount}
        </span>
      )}
    </div>
  );
}
