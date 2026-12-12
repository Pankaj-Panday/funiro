import { FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";
import type { CartItem } from "@/types/cart/cart.types";

const roundToPaise = (amount: number) => Math.round(amount * 100) / 100;

export type CartTotals = ReturnType<typeof getCartTotals>;

export function getCartTotals(items: CartItem[]) {
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : roundToPaise(Math.min(50 + subtotal * 0.01, 200));

  return {
    totalItems,
    subtotal,
    shipping,
    total: roundToPaise(subtotal + shipping),
    // What is still missing for free delivery; 0 once the order has it.
    toFreeShipping: roundToPaise(Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0)),
  };
}
