import { markListFailed } from "@/lib/list-status";
import { getAccountWishlist, setAccountWishlistItem } from "@/lib/wishlist/account-wishlist";
import { mergeGuestWishlistCopy } from "@/lib/wishlist/merge-guest-wishlist-copy";
import { useWishlist, useWishlistStatus } from "@/lib/wishlist/wishlist-store";

// Null when the wishlist couldn't be loaded.
async function fetchIds() {
  try {
    const result = await getAccountWishlist();
    return result.ok ? result.ids : null;
  } catch (error) {
    console.error("account wishlist load failed", error);
    return null;
  }
}

async function saveChange(productId: number, saved: boolean) {
  try {
    const result = await setAccountWishlistItem(productId, saved);
    return result.ok;
  } catch (error) {
    console.error("account wishlist save failed", error);
    return false;
  }
}

// Keeps the wishlist in the store and one user's wishlist on the server the same. Created per
// login, so after stop() its late answers can't touch the next wishlist.
export function createAccountWishlistSync(userId: string) {
  // The changes that haven't been sent yet: product id, and whether it is saved now. Recorded at
  // the click, because another tab can replace the list in the store before they are sent.
  const unsaved = new Map<number, boolean>();
  // The list as the server last confirmed it, to go back to when a save and a load both fail.
  let confirmedIds = useWishlist.getState().ids;
  let wantsMerge = false;
  let wantsLoad = false;
  let needsRestore = false;
  let started = false;
  let stopped = false;
  let working = false;

  // The only place that sends requests, one at a time, so they can't overtake each other.
  async function work() {
    if (!started || working) return;

    working = true;
    while (!stopped && (wantsMerge || unsaved.size > 0 || wantsLoad)) {
      if (wantsMerge) await mergeGuest();
      else if (unsaved.size > 0) await saveNext();
      else await loadWishlist();
    }
    working = false;
  }

  async function mergeGuest() {
    wantsMerge = false;
    // More was added to the guest wishlist than was sent: the rest goes next.
    if (await mergeGuestWishlistCopy()) wantsMerge = true;
  }

  async function saveNext() {
    const [[productId, saved]] = unsaved;
    unsaved.delete(productId);

    const succeeded = await saveChange(productId, saved);
    if (stopped) return;

    if (!succeeded) {
      needsRestore = true;
      wantsLoad = true;
      return;
    }

    confirmChange(productId, saved);
    // Another tab replaced the list in the store meanwhile.
    const shown = useWishlist.getState().ids.includes(productId);
    if (!unsaved.has(productId) && shown !== saved) wantsLoad = true;
  }

  function confirmChange(productId: number, saved: boolean) {
    const otherIds = confirmedIds.filter((id) => id !== productId);
    confirmedIds = saved ? [...otherIds, productId] : otherIds;
  }

  async function loadWishlist() {
    wantsLoad = false;
    const shownIds = useWishlist.getState().ids;
    const savedIds = await fetchIds();
    if (stopped) return;

    // Changed since it was asked for, here or in another tab: the answer may be out of date.
    if (useWishlist.getState().ids !== shownIds) {
      wantsLoad = true;
      return;
    }

    if (savedIds) showLoaded(savedIds);
    else showLoadFailed();
    needsRestore = false;
  }

  function showLoaded(savedIds: number[]) {
    confirmedIds = savedIds;
    useWishlist.setState({ ids: savedIds, userId });
    useWishlistStatus.setState({ status: "ready" });
  }

  function showLoadFailed() {
    // After a log out in another tab the store has no owner, and must not get the list back.
    const isShown = useWishlist.getState().userId === userId;
    if (needsRestore && isShown) useWishlist.setState({ ids: confirmedIds });
    markListFailed(useWishlistStatus);
  }

  return {
    userId,

    // Called once the session confirms the user; changes made before that wait here.
    // The guest wishlist goes first, so those changes apply to the merged one.
    start() {
      if (!started) useWishlistStatus.setState({ status: "pending" });
      started = true;
      wantsMerge = true;
      wantsLoad = true;
      work();
    },

    load() {
      // A merge that failed earlier is tried again.
      wantsMerge = true;
      wantsLoad = true;
      work();
    },

    change(productId: number, saved: boolean) {
      unsaved.set(productId, saved);
      work();
    },

    stop() {
      stopped = true;
    },
  };
}
