import type { CartItem, CartProductDetails } from "@/types/cart/cart.types";

export function fitQuantity(quantity: number, stock: number) {
  // A saved quantity can be anything if localStorage was edited by hand.
  const wholeQuantity = Number.isInteger(quantity) && quantity >= 1 ? quantity : 1;
  // Sold out: the item stays in the cart, so its quantity is left alone.
  if (stock === 0) return wholeQuantity;

  return Math.min(wholeQuantity, stock);
}

// Whether to tell the customer that their quantity was lowered.
function isLowered(item: CartItem, quantity: number, stock: number) {
  if (stock === 0) return false;
  if (Number.isInteger(item.quantity) && quantity < item.quantity) return true;
  // A second refresh finds the quantity already lowered, so the note is carried over.
  return quantity === stock && Boolean(item.lowered);
}

// Applies the server's reply to the cart as it is now, which may have changed since the request.
export function refreshCartItems(
  items: CartItem[],
  requestedIds: number[],
  products: CartProductDetails[],
): CartItem[] {
  const requested = new Set(requestedIds);
  const productsByVariantId = new Map(products.map((product) => [product.variantId, product]));

  const refreshedItems: CartItem[] = [];
  for (const item of items) {
    // Added after the request was sent.
    if (!requested.has(item.variantId)) {
      refreshedItems.push(item);
      continue;
    }

    const product = productsByVariantId.get(item.variantId);
    // Asked for but not returned: it no longer exists.
    if (!product) continue;

    const quantity = fitQuantity(item.quantity, product.stock);
    const lowered = isLowered(item, quantity, product.stock);
    refreshedItems.push({ ...product, quantity, lowered });
  }

  return refreshedItems;
}
