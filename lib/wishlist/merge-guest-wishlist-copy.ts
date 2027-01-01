import { saveGuestCopy } from "@/lib/account-mode";
import { isValidId } from "@/lib/is-valid-id";
import { mergeGuestWishlist } from "@/lib/wishlist/account-wishlist";
import { useWishlist, WISHLIST_KEYS } from "@/lib/wishlist/wishlist-store";

// Adds the guest wishlist saved in this browser to the logged-in user's. When it fails, the copy
// stays for the next try. Says whether guest ids are left to merge.
export async function mergeGuestWishlistCopy() {
  try {
    const sentIds = readGuestIds();
    if (sentIds.length === 0) return false;

    const result = await mergeGuestWishlist(sentIds);
    if (!result.ok) return false;

    // Read again, because more may have been saved while the merge was on its way.
    // An invalid id would never match what was sent, so it would be merged forever.
    const ids = readGuestIds().filter((id) => isValidId(id) && !sentIds.includes(id));
    saveGuestCopy(useWishlist, WISHLIST_KEYS.guest, ids.length > 0 ? { ids } : null);
    return ids.length > 0;
  } catch (error) {
    // Also when the browser blocks localStorage: then there is no copy to merge.
    console.error("guest wishlist merge failed", error);
    return false;
  }
}

// The server checks the ids; here they only need to be a list.
function readGuestIds(): number[] {
  const copy = JSON.parse(window.localStorage.getItem(WISHLIST_KEYS.guest) ?? "null");
  const ids = copy?.state?.ids;
  return Array.isArray(ids) ? ids : [];
}
