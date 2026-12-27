import { create } from "zustand";
import { persist } from "zustand/middleware";

import { syncAcrossTabs } from "@/lib/sync-across-tabs";
import type { CartItem } from "@/types/cart/cart.types";
import type { ProductDetail, ProductVariant } from "@/types/product/catalog.types";

// Only what a cart line keeps, so the product page and a product card's quick add can both add.
export type CartProduct = Pick<ProductDetail, "id" | "slug" | "name"> & {
  category: { name: string };
  images: { color: string; url: string }[];
};
export type CartVariant = Pick<
  ProductVariant,
  "id" | "price" | "stock" | "color" | "colorHex" | "size"
>;

type CartState = {
  items: CartItem[];
  addItem: (product: CartProduct, variant: CartVariant, quantity: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
};

const clampQuantity = (quantity: number, stock: number) => Math.min(Math.max(quantity, 1), stock);

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product, variant, quantity) =>
        set((state) => {
          const id = `${product.id}-${variant.id}`;
          const { price, stock } = variant;

          if (state.items.some((item) => item.id === id)) {
            return {
              items: state.items.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      category: product.category.name,
                      price,
                      stock,
                      quantity: clampQuantity(item.quantity + quantity, stock),
                    }
                  : item,
              ),
            };
          }

          const newItem: CartItem = {
            id,
            productId: product.id,
            variantId: variant.id,
            slug: product.slug,
            name: product.name,
            category: product.category.name,
            image: product.images.find((image) => image.color === variant.color)?.url ?? null,
            price,
            color: variant.color,
            colorHex: variant.colorHex,
            size: variant.size,
            stock,
            quantity: clampQuantity(quantity, stock),
          };

          return { items: [...state.items, newItem] };
        }),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: clampQuantity(quantity, item.stock) } : item,
          ),
        })),

      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      clear: () => set({ items: [] }),
    }),
    { name: "funiro-cart" },
  ),
);

syncAcrossTabs(useCart);
