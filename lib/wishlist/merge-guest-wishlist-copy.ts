import { removeGuestCopy } from "@/lib/account-mode";
import { mergeGuestWishlist } from "@/lib/wishlist/account-wishlist";
import { useWishlist, WISHLIST_KEYS } from "@/lib/wishlist/wishlist-store";

// Adds the guest wishlist saved in this browser to the logged-in user's. When it fails, the copy
// stays for the next try.
export async function mergeGuestWishlistCopy() {
  try {
    const ids = readGuestIds();
    if (ids.length === 0) return;

    const result = await mergeGuestWishlist(ids);
    if (result.ok) removeGuestCopy(useWishlist, WISHLIST_KEYS.guest);
  } catch (error) {
    // Also when the browser blocks localStorage: then there is no copy to merge.
    console.error("guest wishlist merge failed", error);
  }
}

// The server checks the ids; here they only need to be a list.
function readGuestIds(): number[] {
  const copy = JSON.parse(window.localStorage.getItem(WISHLIST_KEYS.guest) ?? "null");
  const ids = copy?.state?.ids;
  return Array.isArray(ids) ? ids : [];
}
