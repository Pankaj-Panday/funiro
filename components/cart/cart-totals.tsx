import { formatPrice } from "@/components/shared/format-price";
import SlidingValue from "@/components/shared/sliding-value";
import type { CartTotals as Totals } from "@/lib/cart/cart-totals";
import { cn } from "@/lib/utils";

type Props = {
  totals: Totals;
  // Tighter rows for the checkout card, where the item list above needs the room.
  compact?: boolean;
  className?: string;
};

const formatDelivery = (charge: number) => (charge === 0 ? "Free" : formatPrice(charge));

export default function CartTotals({ totals, compact = false, className }: Props) {
  const { subtotal, shipping, total } = totals;

  return (
    <dl className={cn("text-sm", compact ? "space-y-3" : "space-y-4", className)}>
      <div className="flex justify-between">
        <dt className="text-ink-muted">Subtotal</dt>
        <dd>
          <SlidingValue value={subtotal} format={formatPrice} />
        </dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-ink-muted">Delivery</dt>
        <dd>
          <SlidingValue value={shipping} format={formatDelivery} />
        </dd>
      </div>
      <div
        className={cn(
          "border-ink/10 flex items-baseline justify-between border-t",
          compact ? "pt-3" : "pt-5",
        )}
      >
        <dt className="font-medium">Total</dt>
        <dd>
          <SlidingValue
            value={total}
            format={formatPrice}
            className="text-subheading font-serif font-medium"
          />
        </dd>
      </div>
    </dl>
  );
}
