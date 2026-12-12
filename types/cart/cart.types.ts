export interface CartItem {
  id: string;
  productId: number;
  name: string;
  // Missing on carts saved in the browser before it was added.
  category?: string;
  image: string;
  price: number;
  color: string;
  size: string;
  stock: number;
  quantity: number;
}
