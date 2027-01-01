import { saveGuestCopy } from "@/lib/account-mode";
import { mergeGuestCart } from "@/lib/cart/account-cart";
import { CART_KEYS, useCart } from "@/lib/cart/cart-store";
import type { GuestCartLine } from "@/lib/cart/guest-cart-lines";
import { isValidId } from "@/lib/is-valid-id";
import type { CartItem } from "@/types/cart/cart.types";

const PENDING_MERGE_KEY = "funiro-pending-merge";

// What was sent and not confirmed yet. The id lets the server tell a retry from a new cart.
type PendingMerge = { id: string; lines: GuestCartLine[] };

// Moves the guest cart saved in this browser into the logged-in user's cart. When it fails, the
// copy and the pending merge stay for the next try. Says whether guest lines are left to merge.
export async function mergeGuestCopy() {
  try {
    const lines = readGuestLines();
    if (lines.length === 0) return false;

    const merge = getNextMerge(lines);
    window.localStorage.setItem(PENDING_MERGE_KEY, JSON.stringify(merge));

    const result = await mergeGuestCart(merge.id, merge.lines);
    if (!result.ok) return false;

    // No longer pending under this id: another tab has finished this merge.
    if (readPendingMerge()?.id === merge.id) {
      removeMergedLines(merge.lines);
      window.localStorage.removeItem(PENDING_MERGE_KEY);
    }
    return readGuestLines().length > 0;
  } catch (error) {
    // Also when the browser blocks localStorage: then there is no copy to merge.
    console.error("guest cart merge failed", error);
    return false;
  }
}

// A retry keeps the id, because the server may have taken the lines already. It sends only what
// is still in the guest cart, which may have changed since.
function getNextMerge(lines: GuestCartLine[]): PendingMerge {
  const pending = readPendingMerge();
  if (pending) {
    const stillThere = pending.lines.flatMap(({ variantId, quantity }) => {
      const current = lines.find((line) => line.variantId === variantId);
      return current ? [{ variantId, quantity: Math.min(quantity, current.quantity) }] : [];
    });
    if (stillThere.length > 0) return { id: pending.id, lines: stillThere };
  }

  return { id: crypto.randomUUID(), lines };
}

function readPendingMerge(): PendingMerge | null {
  try {
    const pending = JSON.parse(window.localStorage.getItem(PENDING_MERGE_KEY) ?? "null");
    const isValid = typeof pending?.id === "string" && Array.isArray(pending.lines);
    return isValid && pending.lines.every(Boolean) ? pending : null;
  } catch {
    return null;
  }
}

function readGuestItems(): CartItem[] {
  const copy = JSON.parse(window.localStorage.getItem(CART_KEYS.guest) ?? "null");
  const items = copy?.state?.items;
  return Array.isArray(items) ? items : [];
}

// The server checks the values; here they only need to have the right shape.
function readGuestLines(): GuestCartLine[] {
  return readGuestItems().map((item) => ({
    variantId: item?.variantId,
    quantity: item?.quantity,
  }));
}

// Read again, because the guest cart may have changed while the merge was on its way.
function removeMergedLines(mergedLines: GuestCartLine[]) {
  const items = readGuestItems().flatMap((item) => {
    // An invalid id would never match what was sent, so it would be merged forever.
    if (!isValidId(item?.variantId)) return [];

    const merged = mergedLines.find((line) => line.variantId === item.variantId);
    const quantity = item.quantity - (merged?.quantity ?? 0);
    return Number.isInteger(quantity) && quantity > 0 ? [{ ...item, quantity }] : [];
  });
  saveGuestCopy(useCart, CART_KEYS.guest, items.length > 0 ? { items } : null);
}
