import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getCartItemId } from "@/lib/cart/cart-item-id";
import { fitQuantity, refreshCartItems } from "@/lib/cart/refresh-cart-items";
import { syncAcrossTabs } from "@/lib/sync-across-tabs";
import type { CartItem, CartProductDetails } from "@/types/cart/cart.types";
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
  // Whose account cart this is; null for the guest cart.
  userId: string | null;
  saveFailed: boolean;
  addItem: (product: CartProduct, variant: CartVariant, quantity: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  refresh: (requestedIds: number[], products: CartProductDetails[]) => void;
  clearLoweredNotes: () => void;
  clear: () => void;
};

export const GUEST_CART_KEY = "funiro-cart";
// A copy of the logged-in user's cart, only so it can be painted before the server answers.
export const ACCOUNT_CART_KEY = "funiro-account-cart";

export const emptyCart = () => ({ items: [], userId: null, saveFailed: false });

// Starting from the account copy when there is one, so its owner doesn't see the guest cart first.
function getInitialKey() {
  try {
    return window.localStorage.getItem(ACCOUNT_CART_KEY) ? ACCOUNT_CART_KEY : GUEST_CART_KEY;
  } catch {
    // No localStorage: on the server, or blocked by the browser.
    return GUEST_CART_KEY;
  }
}

const withoutNote = (item: CartItem): CartItem => ({ ...item, lowered: false });
const getVariantIds = (items: CartItem[]) => items.map((item) => item.variantId);

type ChangeListener = (variantIds: number[], added?: number) => void;
let announceChange: ChangeListener = () => {};

// Tells the listener which variants the user changed, and for an add how many were added. Carts coming from the server or another tab
// aren't announced.
export function onCartChange(listener: ChangeListener) {
  announceChange = listener;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      ...emptyCart(),

      addItem: (product, variant, quantity) => {
        set((state) => {
          const id = getCartItemId(product.id, variant.id);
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
                      quantity: fitQuantity(item.quantity + quantity, stock),
                      // Says why the quantity didn't go up by what was asked.
                      lowered: stock > 0 && item.quantity + quantity > stock,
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
            quantity: fitQuantity(quantity, stock),
          };

          return { items: [...state.items, newItem] };
        });
        announceChange([variant.id], quantity);
      },

      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: fitQuantity(quantity, item.stock), lowered: false }
              : item,
          ),
        }));
        announceChange(getVariantIds(get().items.filter((item) => item.id === id)));
      },

      removeItem: (id) => {
        const removed = get().items.filter((item) => item.id === id);
        set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
        announceChange(getVariantIds(removed));
      },

      refresh: (requestedIds, products) =>
        set((state) => ({ items: refreshCartItems(state.items, requestedIds, products) })),

      clearLoweredNotes: () => {
        const noted = get().items.filter((item) => item.lowered);
        if (noted.length === 0) return;

        set((state) => ({ items: state.items.map(withoutNote) }));
        // Saves the lowered quantity to the account, or the next load would lower it again and
        // bring the note back.
        announceChange(getVariantIds(noted));
      },

      clear: () => {
        const removed = get().items;
        set({ items: [] });
        announceChange(getVariantIds(removed));
      },
    }),
    {
      name: getInitialKey(),
      // The notes are for the cart on screen only, so a page reload doesn't repeat them.
      partialize: ({ items, userId }) => ({ items: items.map(withoutNote), userId }),
      // Starts from an empty cart, so switching to a key with nothing saved shows nothing.
      merge: (saved, current) => ({ ...current, ...emptyCart(), ...(saved as Partial<CartState>) }),
    },
  ),
);

// Rehydrating only reads. Resetting would save again, and so bring back the account copy that a log
// out in another tab has just removed.
syncAcrossTabs(useCart, () => useCart.persist.rehydrate());
