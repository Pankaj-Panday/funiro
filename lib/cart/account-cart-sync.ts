import { addAccountCartItem, getAccountCart, setAccountCartItem } from "@/lib/cart/account-cart";
import { useCart, useCartStatus } from "@/lib/cart/cart-store";
import { mergeGuestCopy } from "@/lib/cart/merge-guest-copy";
import { refreshCartItems } from "@/lib/cart/refresh-cart-items";
import { markListFailed } from "@/lib/list-status";
import type { AccountCartItem, CartItem } from "@/types/cart/cart.types";

type CartChange = {
  // The line as it was right after the click; undefined when it was removed.
  item: CartItem | undefined;
  // Set while the variant was only added to. The server adds this to what it has, because the
  // quantity shown here may be out of date.
  added?: number;
};

const findItem = (items: CartItem[], variantId: number) =>
  items.find((item) => item.variantId === variantId);

// Null when the cart couldn't be loaded.
async function fetchCart() {
  try {
    const result = await getAccountCart();
    return result.ok ? result.items : null;
  } catch (error) {
    console.error("account cart load failed", error);
    return null;
  }
}

async function saveChange(variantId: number, { item, added }: CartChange) {
  try {
    const result = added
      ? await addAccountCartItem(variantId, added)
      : await setAccountCartItem(variantId, item?.quantity ?? 0);
    return result.ok;
  } catch (error) {
    console.error("account cart save failed", error);
    return false;
  }
}

// Lowers the saved quantities to the stock, with the same rules and note as the guest cart.
function toCartItems(savedItems: AccountCartItem[], shownItems: CartItem[]) {
  const items = savedItems.map((saved) => {
    const shown = findItem(shownItems, saved.variantId);
    // The server lowers a quantity above the stock when saving it, so that gets the note too.
    const lowered = shown && (shown.lowered || shown.quantity > saved.quantity);
    return { ...saved, lowered };
  });
  const variantIds = items.map((item) => item.variantId);

  return refreshCartItems(items, variantIds, savedItems.map(withoutQuantity));
}

function withoutQuantity({ quantity: _quantity, ...product }: AccountCartItem) {
  return product;
}

// Keeps the cart in the store and one user's cart on the server the same. Created per login, so
// after stop() its late answers can't touch the next cart.
export function createAccountCartSync(userId: string) {
  // The changes that haven't been sent yet, by variant id. Recorded at the click, because another
  // tab can replace the cart in the store before they are sent.
  const unsaved = new Map<number, CartChange>();
  // The cart as the server last confirmed it, to go back to when a save and a load both fail.
  let confirmedItems = useCart.getState().items;
  let wantsMerge = false;
  let wantsLoad = false;
  let needsRestore = false;
  let started = false;
  let stopped = false;
  let working = false;

  // False after a log out in another tab: the store has no owner then, and must not get this cart back.
  const isShown = () => useCart.getState().userId === userId;

  // The only place that sends requests, one at a time, so they can't overtake each other.
  async function work() {
    if (!started || working) return;

    working = true;
    while (!stopped && (wantsMerge || unsaved.size > 0 || wantsLoad)) {
      if (wantsMerge) await mergeGuest();
      else if (unsaved.size > 0) await saveNext();
      else await loadCart();
    }
    working = false;
  }

  async function mergeGuest() {
    wantsMerge = false;
    // More was added to the guest cart than was sent: the rest goes next.
    if (await mergeGuestCopy()) wantsMerge = true;
  }

  async function saveNext() {
    const [[variantId, change]] = unsaved;
    unsaved.delete(variantId);

    const saved = await saveChange(variantId, change);
    if (stopped) return;

    if (saved) {
      confirmItem(variantId, change.item);
      if (needsLoadAfter(variantId, change)) wantsLoad = true;
      return;
    }

    // Never sent again: an add that did arrive would count twice.
    unsaved.clear();
    needsRestore = true;
    wantsLoad = true;
    if (isShown()) useCart.setState({ saveFailed: true });
  }

  function needsLoadAfter(variantId: number, { item, added }: CartChange) {
    // Only the server knows the total after an add.
    if (added) return true;
    if (unsaved.has(variantId)) return false;

    // Another tab replaced the cart in the store meanwhile.
    const shown = findItem(useCart.getState().items, variantId);
    return shown?.quantity !== item?.quantity;
  }

  function queueChange(variantId: number, added?: number) {
    const item = findItem(useCart.getState().items, variantId);
    const queued = unsaved.get(variantId);

    const onlyAdds = added && (!queued || queued.added);
    unsaved.set(variantId, onlyAdds ? { item, added: (queued?.added ?? 0) + added } : { item });
  }

  function confirmItem(variantId: number, item: CartItem | undefined) {
    if (!item) {
      confirmedItems = confirmedItems.filter((confirmed) => confirmed.variantId !== variantId);
    } else if (findItem(confirmedItems, variantId)) {
      confirmedItems = confirmedItems.map((confirmed) =>
        confirmed.variantId === variantId ? item : confirmed,
      );
    } else {
      confirmedItems = [...confirmedItems, item];
    }
  }

  async function loadCart() {
    wantsLoad = false;
    const shownItems = useCart.getState().items;
    const savedItems = await fetchCart();
    if (stopped) return;

    // Changed since it was asked for, here or in another tab: the answer may be out of date.
    if (useCart.getState().items !== shownItems) {
      wantsLoad = true;
      return;
    }

    if (savedItems) confirmedItems = toCartItems(savedItems, shownItems);
    if (savedItems || (needsRestore && isShown())) {
      useCart.setState({ items: confirmedItems, userId });
    }
    if (savedItems) useCartStatus.setState({ status: "ready" });
    else markListFailed(useCartStatus);
    needsRestore = false;
  }

  return {
    userId,

    // Called once the session confirms the user; changes made before that wait here.
    // The guest cart goes first, so those changes apply to the merged cart.
    start() {
      if (!started) useCartStatus.setState({ status: "pending" });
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

    change(variantIds: number[], added?: number) {
      variantIds.forEach((variantId) => queueChange(variantId, added));
      if (useCart.getState().saveFailed) useCart.setState({ saveFailed: false });
      work();
    },

    stop() {
      stopped = true;
    },
  };
}
