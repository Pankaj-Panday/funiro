import { createAccountMode } from "@/lib/account-mode";
import { createAccountWishlistSync } from "@/lib/wishlist/account-wishlist-sync";
import {
  emptyWishlist,
  onWishlistChange,
  useWishlist,
  useWishlistStatus,
  WISHLIST_KEYS,
} from "@/lib/wishlist/wishlist-store";

const wishlistMode = createAccountMode({
  store: useWishlist,
  keys: WISHLIST_KEYS,
  getEmptyState: emptyWishlist,
  createSync: createAccountWishlistSync,
});

onWishlistChange((productId, saved) => wishlistMode.getSync()?.change(productId, saved));

export const showAccountWishlist = wishlistMode.showAccount;
export const loadAccountWishlist = wishlistMode.load;

export function showGuestWishlist() {
  wishlistMode.showGuest();
  useWishlistStatus.setState({ status: "ready" });
}
