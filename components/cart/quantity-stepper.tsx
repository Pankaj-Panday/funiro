import SharedQuantityStepper from "@/components/shared/quantity-stepper";
import { useCart } from "@/lib/cart/cart-store";
import type { CartItem } from "@/types/cart/cart.types";

type Props = {
  item: CartItem;
};

export default function QuantityStepper({ item }: Props) {
  const { id, name, stock, quantity } = item;
  const updateQuantity = useCart((state) => state.updateQuantity);

  return (
    <SharedQuantityStepper
      value={quantity}
      max={stock}
      label={name}
      onChange={(next) => updateQuantity(id, next)}
    />
  );
}
