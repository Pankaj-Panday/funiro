export interface CartItem {
  id: string;
  productId: number;
  // variantId, slug and colorHex are missing on carts saved before the catalog moved to the database.
  variantId?: number;
  slug?: string;
  name: string;
  // Missing on carts saved in the browser before it was added.
  category?: string;
  // Null until the product has photos for this colour.
  image: string | null;
  price: number;
  // The colour's name; older carts stored its hex here.
  color: string;
  colorHex?: string;
  size: string | null;
  stock: number;
  quantity: number;
}
