import { Minus, Plus } from "lucide-react";

import SlidingValue from "@/components/shared/sliding-value";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-store";
import type { CartItem } from "@/types/cart/cart.types";

type Props = {
  item: CartItem;
};

const stepClass = "h-full w-10 rounded-none";

export default function QuantityStepper({ item }: Props) {
  const { id, name, stock, quantity } = item;
  const updateQuantity = useCart((state) => state.updateQuantity);

  return (
    <div className="border-border flex h-11 items-center overflow-hidden rounded-sm border lg:h-10">
      <Button
        variant="ghost"
        size="none"
        aria-label={`Decrease quantity of ${name}`}
        disabled={quantity <= 1}
        onClick={() => updateQuantity(id, quantity - 1)}
        className={stepClass}
      >
        <Minus className="size-3.5" />
      </Button>
      <SlidingValue value={quantity} className="min-w-8 justify-items-center text-sm" />
      <Button
        variant="ghost"
        size="none"
        aria-label={`Increase quantity of ${name}`}
        disabled={quantity >= stock}
        onClick={() => updateQuantity(id, quantity + 1)}
        className={stepClass}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
