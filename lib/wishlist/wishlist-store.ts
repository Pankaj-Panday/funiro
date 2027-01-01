import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getInitialKey } from "@/lib/account-mode";
import { syncAcrossTabs } from "@/lib/sync-across-tabs";

type WishlistState = {
  // The saved products, oldest first.
  ids: number[];
  // Whose account wishlist this is; null for the guest wishlist.
  userId: string | null;
  toggle: (productId: number) => void;
};

export const WISHLIST_KEYS = { guest: "funiro-wishlist", account: "funiro-account-wishlist" };

export const emptyWishlist = () => ({ ids: [], userId: null });

type ChangeListener = (productId: number, saved: boolean) => void;
let announceChange: ChangeListener = () => {};

// Tells the listener which product the user saved or un-saved. Lists coming from the server or
// another tab aren't announced.
export function onWishlistChange(listener: ChangeListener) {
  announceChange = listener;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ...emptyWishlist(),

      toggle: (productId) => {
        const saved = !get().ids.includes(productId);
        set(({ ids }) => ({
          ids: saved ? [...ids, productId] : ids.filter((id) => id !== productId),
        }));
        announceChange(productId, saved);
      },
    }),
    {
      name: getInitialKey(WISHLIST_KEYS),
      partialize: ({ ids, userId }) => ({ ids, userId }),
      // Starts from an empty list, so switching to a key with nothing saved shows nothing.
      merge: (saved, current) => ({
        ...current,
        ...emptyWishlist(),
        ...(saved as Partial<WishlistState>),
      }),
    },
  ),
);

syncAcrossTabs(useWishlist);

// Whether the list above is the real one yet, so the page doesn't call it empty too early.
// A store of its own, because every change to the one above is saved in the browser.
type WishlistStatus = { status: "pending" | "ready" | "failed" };

export const useWishlistStatus = create<WishlistStatus>()(() => ({ status: "pending" }));

// Once the list has been ready, a later failed load changes nothing.
export function markWishlistFailed() {
  if (useWishlistStatus.getState().status === "pending") {
    useWishlistStatus.setState({ status: "failed" });
  }
}
