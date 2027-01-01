export interface CartItem {
  id: string;
  productId: number;
  variantId: number;
  slug: string;
  name: string;
  category: string;
  // Null until the product has photos for this colour.
  image: string | null;
  price: number;
  // The colour's name.
  color: string;
  colorHex: string;
  size: string | null;
  stock: number;
  quantity: number;
  // The quantity was lowered to the stock, so the cart says how many are left.
  lowered?: boolean;
}

// What the server knows about a cart line; the quantity is the user's.
export type CartProductDetails = Omit<CartItem, "quantity" | "lowered">;

// A line of a logged-in user's cart as the server saved it.
export type AccountCartItem = CartProductDetails & { quantity: number };
