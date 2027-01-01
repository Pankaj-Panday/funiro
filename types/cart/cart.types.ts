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
}

// What the server knows about a cart line; the quantity is the user's.
export type CartProductDetails = Omit<CartItem, "quantity">;
