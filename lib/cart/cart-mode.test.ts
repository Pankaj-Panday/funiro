import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AccountCartItem } from "@/types/cart/cart.types";

import type { ChangeAccountCartResult, GetAccountCartResult } from "./account-cart";
import type { GuestCartLine } from "./guest-cart-lines";

const getAccountCart = vi.fn<() => Promise<GetAccountCartResult>>();
const setAccountCartItem =
  vi.fn<(variantId: number, quantity: number) => Promise<ChangeAccountCartResult>>();
const addAccountCartItem =
  vi.fn<(variantId: number, amount: number) => Promise<ChangeAccountCartResult>>();
const mergeGuestCart =
  vi.fn<(guestCartId: string, lines: GuestCartLine[]) => Promise<ChangeAccountCartResult>>();
vi.mock("./account-cart", () => ({
  getAccountCart,
  setAccountCartItem,
  addAccountCartItem,
  mergeGuestCart,
}));

const makeItem = (variantId: number, quantity: number, stock = 9): AccountCartItem => ({
  id: `1-${variantId}`,
  productId: 1,
  variantId,
  slug: "oak-chair",
  name: "Oak chair",
  category: "Chairs",
  image: null,
  price: 1000,
  color: "Oak",
  colorHex: "#b08a5a",
  size: null,
  stock,
  quantity,
});

const product = {
  id: 1,
  slug: "oak-chair",
  name: "Oak chair",
  category: { name: "Chairs" },
  images: [],
};
const variant = { id: 10, price: 1000, stock: 9, color: "Oak", colorHex: "#b08a5a", size: null };

const GUEST_KEY = "funiro-cart";
const ACCOUNT_KEY = "funiro-account-cart";
const PENDING_KEY = "funiro-pending-merge";

let saved: Map<string, string>;
let sendStorageEvent: (event: { key: string | null; newValue: string | null }) => void;

const saveCopy = (key: string, items: AccountCartItem[], userId: string | null) =>
  saved.set(key, JSON.stringify({ state: { items, userId }, version: 0 }));

// A request whose answer the test gives when it wants to.
function defer<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

// The modules keep state and read localStorage when they load, so this is one page load.
async function loadPage() {
  vi.resetModules();
  const { useCart, useCartStatus } = await import("./cart-store");
  const mode = await import("./cart-mode");
  const quantities = () =>
    useCart.getState().items.map((item) => [item.variantId, item.quantity] as const);
  const status = () => useCartStatus.getState().status;
  return { useCart, quantities, status, ...mode };
}

async function loadPageAs(userId: string, items: AccountCartItem[]) {
  getAccountCart.mockResolvedValue({ ok: true, items });
  const page = await loadPage();
  page.showAccountCart(userId);
  await settle();
  return page;
}

beforeEach(() => {
  saved = new Map();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
    addEventListener: (_type: string, listener: typeof sendStorageEvent) => {
      sendStorageEvent = listener;
    },
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
  getAccountCart.mockReset().mockResolvedValue({ ok: true, items: [] });
  setAccountCartItem.mockReset().mockResolvedValue({ ok: true });
  addAccountCartItem.mockReset().mockResolvedValue({ ok: true });
  mergeGuestCart.mockReset().mockResolvedValue({ ok: true });
});

describe("saving the account cart", () => {
  it("sends fast changes one at a time and only the last quantity", async () => {
    const { useCart } = await loadPageAs("asha", [makeItem(10, 1), makeItem(11, 1)]);
    const first = defer<ChangeAccountCartResult>();
    setAccountCartItem.mockReturnValueOnce(first.promise);

    const { updateQuantity, removeItem } = useCart.getState();
    updateQuantity("1-10", 2);
    updateQuantity("1-10", 3);
    updateQuantity("1-10", 4);
    removeItem("1-11");
    await settle();
    expect(setAccountCartItem.mock.calls).toEqual([[10, 2]]);

    first.resolve({ ok: true });
    await settle();
    expect(setAccountCartItem.mock.calls).toEqual([
      [10, 2],
      [10, 4],
      [11, 0],
    ]);
  });

  it("removes every item when the cart is cleared", async () => {
    const { useCart } = await loadPageAs("asha", [makeItem(10, 1), makeItem(11, 1)]);

    useCart.getState().clear();
    await settle();

    expect(setAccountCartItem.mock.calls).toEqual([
      [10, 0],
      [11, 0],
    ]);
  });

  it("goes back to the server's cart when a save fails", async () => {
    const { useCart, quantities } = await loadPageAs("asha", [makeItem(10, 1)]);
    setAccountCartItem.mockResolvedValueOnce({ ok: false });
    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(10, 2)] });

    useCart.getState().updateQuantity("1-10", 5);
    await settle();
    expect(quantities()).toEqual([[10, 2]]);
    expect(useCart.getState().saveFailed).toBe(true);

    useCart.getState().updateQuantity("1-10", 3);
    expect(useCart.getState().saveFailed).toBe(false);
  });

  it("goes back to the last confirmed cart when the load fails as well", async () => {
    const { useCart, quantities } = await loadPageAs("asha", [makeItem(10, 1)]);
    useCart.getState().updateQuantity("1-10", 3);
    await settle();

    setAccountCartItem.mockRejectedValue(new Error("offline"));
    getAccountCart.mockRejectedValue(new Error("offline"));
    useCart.getState().updateQuantity("1-10", 5);
    await settle();

    expect(quantities()).toEqual([[10, 3]]);
    expect(useCart.getState().saveFailed).toBe(true);
  });
});

describe("another tab replacing the cart", () => {
  it("still sends the queued removals, then shows the server's cart", async () => {
    const items = [makeItem(10, 1), makeItem(11, 1)];
    const { useCart, quantities } = await loadPageAs("asha", items);
    const oldCopy = saved.get(ACCOUNT_KEY)!;
    const first = defer<ChangeAccountCartResult>();
    setAccountCartItem.mockReturnValueOnce(first.promise);
    getAccountCart.mockResolvedValue({ ok: true, items: [] });

    useCart.getState().removeItem("1-10");
    useCart.getState().removeItem("1-11");
    saved.set(ACCOUNT_KEY, oldCopy);
    sendStorageEvent({ key: ACCOUNT_KEY, newValue: oldCopy });
    expect(quantities()).toHaveLength(2);
    first.resolve({ ok: true });
    await settle();

    expect(setAccountCartItem.mock.calls).toEqual([
      [10, 0],
      [11, 0],
    ]);
    expect(quantities()).toEqual([]);
  });
});

describe("adding to the account cart", () => {
  it("sends the amount before the first load, then shows the server's total", async () => {
    const firstLoad = defer<GetAccountCartResult>();
    getAccountCart.mockReturnValueOnce(firstLoad.promise);
    const { useCart, quantities, showAccountCart } = await loadPage();
    showAccountCart("asha");
    await settle();

    useCart.getState().addItem(product, variant, 1);
    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(10, 4)] });
    firstLoad.resolve({ ok: true, items: [makeItem(10, 3)] });
    await settle();

    expect(addAccountCartItem.mock.calls).toEqual([[10, 1]]);
    expect(setAccountCartItem).not.toHaveBeenCalled();
    expect(quantities()).toEqual([[10, 4]]);
  });

  it("never sends a failed add again", async () => {
    const { useCart, quantities } = await loadPageAs("asha", [makeItem(10, 3)]);
    addAccountCartItem.mockRejectedValue(new Error("offline"));

    useCart.getState().addItem(product, variant, 1);
    await settle();

    expect(addAccountCartItem).toHaveBeenCalledTimes(1);
    expect(quantities()).toEqual([[10, 3]]);
    expect(useCart.getState().saveFailed).toBe(true);
  });

  // The changes wait behind a save of another item, so they are still queued together.
  async function loadPageWithBusyQueue() {
    const page = await loadPageAs("asha", [makeItem(10, 3), makeItem(11, 1)]);
    const busy = defer<ChangeAccountCartResult>();
    setAccountCartItem.mockReturnValueOnce(busy.promise);
    page.useCart.getState().updateQuantity("1-11", 2);
    const finish = async () => {
      busy.resolve({ ok: true });
      await settle();
    };
    return { ...page.useCart.getState(), finish };
  }

  it("sums up quick adds", async () => {
    const { addItem, finish } = await loadPageWithBusyQueue();

    addItem(product, variant, 1);
    addItem(product, variant, 2);
    await finish();

    expect(addAccountCartItem.mock.calls).toEqual([[10, 3]]);
  });

  it("sends one quantity for an add followed by a quantity change", async () => {
    const { addItem, updateQuantity, finish } = await loadPageWithBusyQueue();

    addItem(product, variant, 1);
    updateQuantity("1-10", 6);
    await finish();

    expect(addAccountCartItem).not.toHaveBeenCalled();
    expect(setAccountCartItem.mock.calls).toEqual([
      [11, 2],
      [10, 6],
    ]);
  });

  it("sends one quantity for a quantity change followed by an add", async () => {
    const { addItem, updateQuantity, finish } = await loadPageWithBusyQueue();

    updateQuantity("1-10", 6);
    addItem(product, variant, 1);
    await finish();

    expect(addAccountCartItem).not.toHaveBeenCalled();
    expect(setAccountCartItem.mock.calls).toEqual([
      [11, 2],
      [10, 7],
    ]);
  });
});

describe("loading the account cart", () => {
  it("lowers a quantity to the stock and keeps the note on the next load", async () => {
    const { useCart, loadAccountCart } = await loadPageAs("asha", [makeItem(10, 5, 2)]);
    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: true });

    loadAccountCart();
    await settle();
    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: true });
  });

  it("saves the lowered quantity once the note has been seen", async () => {
    const { useCart } = await loadPageAs("asha", [makeItem(10, 5, 2)]);
    expect(setAccountCartItem).not.toHaveBeenCalled();

    useCart.getState().clearLoweredNotes();
    await settle();

    expect(setAccountCartItem.mock.calls).toEqual([[10, 2]]);
  });

  it("notes a quantity that the server lowered while saving it", async () => {
    const { useCart, loadAccountCart } = await loadPageAs("asha", [makeItem(10, 1)]);
    useCart.getState().updateQuantity("1-10", 5);
    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(10, 2, 2)] });

    loadAccountCart();
    await settle();

    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: true });
  });

  it("ignores an answer from before a change, and loads again after saving it", async () => {
    const { useCart, quantities, loadAccountCart } = await loadPageAs("asha", [makeItem(10, 1)]);
    const oldAnswer = defer<GetAccountCartResult>();
    const save = defer<ChangeAccountCartResult>();
    getAccountCart.mockReturnValueOnce(oldAnswer.promise);
    setAccountCartItem.mockReturnValueOnce(save.promise);

    loadAccountCart();
    // The request goes out once the merge step has found nothing to send.
    await settle();
    useCart.getState().updateQuantity("1-10", 4);
    oldAnswer.resolve({ ok: true, items: [makeItem(10, 1)] });
    await settle();
    expect(quantities()).toEqual([[10, 4]]);

    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(10, 4), makeItem(11, 1)] });
    save.resolve({ ok: true });
    await settle();
    expect(quantities()).toEqual([
      [10, 4],
      [11, 1],
    ]);
  });
});

describe("account cart status", () => {
  it("is pending until the server has answered", async () => {
    const load = defer<GetAccountCartResult>();
    getAccountCart.mockReturnValueOnce(load.promise);
    const { status, showAccountCart } = await loadPage();
    showAccountCart("asha");
    await settle();
    expect(status()).toBe("pending");

    load.resolve({ ok: true, items: [] });
    await settle();
    expect(status()).toBe("ready");
  });

  it("says when the first load failed, but not when a later one did", async () => {
    getAccountCart.mockResolvedValue({ ok: false });
    const { status, showAccountCart, loadAccountCart } = await loadPage();
    showAccountCart("asha");
    await settle();
    expect(status()).toBe("failed");

    getAccountCart.mockResolvedValueOnce({ ok: true, items: [] });
    loadAccountCart();
    await settle();
    loadAccountCart();
    await settle();
    expect(status()).toBe("ready");
  });

  it("is ready for guests", async () => {
    const { status, showGuestCart } = await loadPage();
    showGuestCart();
    expect(status()).toBe("ready");
  });
});

describe("switching carts", () => {
  it("starts from the account copy and sends nothing until the user is known", async () => {
    saveCopy(GUEST_KEY, [makeItem(20, 1)], null);
    saveCopy(ACCOUNT_KEY, [makeItem(10, 1)], "asha");
    const { useCart, quantities, showAccountCart } = await loadPage();
    expect(quantities()).toEqual([[10, 1]]);

    useCart.getState().updateQuantity("1-10", 2);
    await settle();
    expect(setAccountCartItem).not.toHaveBeenCalled();

    showAccountCart("asha");
    await settle();
    expect(setAccountCartItem.mock.calls).toEqual([[10, 2]]);
  });

  it("drops another user's copy and its unsaved changes", async () => {
    saveCopy(ACCOUNT_KEY, [makeItem(10, 1)], "asha");
    getAccountCart.mockResolvedValue({ ok: false });
    const { useCart, quantities, showAccountCart } = await loadPage();
    useCart.getState().updateQuantity("1-10", 2);

    showAccountCart("ravi");
    expect(quantities()).toEqual([]);
    await settle();

    expect(quantities()).toEqual([]);
    expect(setAccountCartItem).not.toHaveBeenCalled();
    expect(saved.get(ACCOUNT_KEY)).not.toContain("asha");
  });

  it("removes the account cart after a log out and ignores late answers", async () => {
    const page = await loadPageAs("asha", [makeItem(10, 1)]);
    expect(page.quantities()).toEqual([[10, 1]]);

    const lateAnswer = defer<GetAccountCartResult>();
    getAccountCart.mockReturnValueOnce(lateAnswer.promise);
    page.loadAccountCart();
    page.showGuestCart();
    lateAnswer.resolve({ ok: true, items: [makeItem(10, 7)] });
    await settle();

    expect(page.quantities()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
  });

  it("ignores a save that fails after the log out", async () => {
    const { useCart, showGuestCart } = await loadPageAs("asha", [makeItem(10, 1)]);
    const save = defer<ChangeAccountCartResult>();
    setAccountCartItem.mockReturnValueOnce(save.promise);

    useCart.getState().updateQuantity("1-10", 2);
    showGuestCart();
    save.resolve({ ok: false });
    await settle();

    expect(useCart.getState()).toMatchObject({ items: [], saveFailed: false });
  });

  it("never saves a guest's changes to an account", async () => {
    saveCopy(GUEST_KEY, [makeItem(20, 1)], null);
    const { useCart, showGuestCart } = await loadPage();
    showGuestCart();

    useCart.getState().updateQuantity("1-20", 2);
    await settle();

    expect(setAccountCartItem).not.toHaveBeenCalled();
    expect(mergeGuestCart).not.toHaveBeenCalled();
    expect(saved.has(GUEST_KEY)).toBe(true);
  });

  it("writes nothing back when another tab logs out during a save", async () => {
    const { useCart, quantities } = await loadPageAs("asha", [makeItem(10, 1)]);
    const save = defer<ChangeAccountCartResult>();
    setAccountCartItem.mockReturnValueOnce(save.promise);
    getAccountCart.mockResolvedValue({ ok: false });
    useCart.getState().updateQuantity("1-10", 2);

    saved.delete(ACCOUNT_KEY);
    sendStorageEvent({ key: ACCOUNT_KEY, newValue: null });
    save.resolve({ ok: false });
    await settle();

    expect(quantities()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
  });

  it("writes nothing back when another tab logs out", async () => {
    // Not merged, so there is a guest cart that could be overwritten.
    mergeGuestCart.mockResolvedValue({ ok: false });
    saveCopy(GUEST_KEY, [makeItem(20, 1)], null);
    const guestCopy = saved.get(GUEST_KEY);
    const { quantities, showGuestCart } = await loadPageAs("asha", [makeItem(10, 1)]);

    saved.delete(ACCOUNT_KEY);
    sendStorageEvent({ key: ACCOUNT_KEY, newValue: null });
    expect(quantities()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
    expect(saved.get(GUEST_KEY)).toBe(guestCopy);

    showGuestCart();
    expect(quantities()).toEqual([[20, 1]]);
  });
});

describe("merging the guest cart", () => {
  const guestLines = [{ variantId: 20, quantity: 2 }];

  beforeEach(() => saveCopy(GUEST_KEY, [makeItem(20, 2)], null));

  it("sends it once with an id, then removes it from the browser", async () => {
    const { quantities, showAccountCart, showGuestCart } = await loadPageAs("asha", [
      makeItem(20, 5),
    ]);

    expect(mergeGuestCart.mock.calls).toEqual([[expect.any(String), guestLines]]);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(saved.has(PENDING_KEY)).toBe(false);
    expect(quantities()).toEqual([[20, 5]]);

    showAccountCart("asha");
    await settle();
    expect(mergeGuestCart).toHaveBeenCalledTimes(1);

    showGuestCart();
    expect(quantities()).toEqual([]);
  });

  it("drops an invalid id instead of merging it forever", async () => {
    saved.set(
      GUEST_KEY,
      '{"state":{"items":[{"variantId":{},"quantity":1}],"userId":null},"version":0}',
    );
    // Fails after a few calls, so that an endless merge cannot hang the test.
    mergeGuestCart.mockImplementation(async () => ({ ok: mergeGuestCart.mock.calls.length < 4 }));

    const { quantities } = await loadPageAs("asha", [makeItem(20, 5)]);

    expect(mergeGuestCart).toHaveBeenCalledTimes(1);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(quantities()).toEqual([[20, 5]]);
  });

  it("keeps it when the merge fails, and retries with the same id", async () => {
    mergeGuestCart.mockRejectedValueOnce(new Error("offline"));
    const { useCart } = await loadPageAs("asha", []);
    expect(saved.has(GUEST_KEY)).toBe(true);
    expect(useCart.getState().saveFailed).toBe(false);

    await loadPageAs("asha", []);

    const [first, second] = mergeGuestCart.mock.calls;
    expect(second).toEqual(first);
    expect(saved.has(GUEST_KEY)).toBe(false);
  });

  it("gives items added later in an unaware tab a new id", async () => {
    const { showAccountCart } = await loadPageAs("asha", []);
    saveCopy(GUEST_KEY, [makeItem(21, 1)], null);

    showAccountCart("asha");
    await settle();

    const [first, second] = mergeGuestCart.mock.calls;
    expect(second[1]).toEqual([{ variantId: 21, quantity: 1 }]);
    expect(second[0]).not.toBe(first[0]);
  });

  it("merges before the queued changes and the load", async () => {
    saveCopy(ACCOUNT_KEY, [makeItem(10, 1)], "asha");
    const merge = defer<ChangeAccountCartResult>();
    mergeGuestCart.mockReturnValueOnce(merge.promise);
    const { useCart, showAccountCart } = await loadPage();
    useCart.getState().updateQuantity("1-10", 2);

    showAccountCart("asha");
    await settle();
    expect(mergeGuestCart).toHaveBeenCalledTimes(1);
    expect(setAccountCartItem).not.toHaveBeenCalled();
    expect(getAccountCart).not.toHaveBeenCalled();

    merge.resolve({ ok: true });
    await settle();
    expect(setAccountCartItem.mock.calls).toEqual([[10, 2]]);
    expect(getAccountCart).toHaveBeenCalled();
  });

  it("keeps the guest items on screen until the account cart has loaded", async () => {
    const load = defer<GetAccountCartResult>();
    getAccountCart.mockReturnValueOnce(load.promise);
    const { quantities, showAccountCart } = await loadPage();

    showAccountCart("asha");
    expect(quantities()).toEqual([[20, 2]]);
    await settle();
    expect(quantities()).toEqual([[20, 2]]);

    load.resolve({ ok: true, items: [makeItem(10, 1), makeItem(20, 3)] });
    await settle();
    expect(quantities()).toEqual([
      [10, 1],
      [20, 3],
    ]);
  });

  it("is gone when the merge succeeds after a log out", async () => {
    const merge = defer<ChangeAccountCartResult>();
    mergeGuestCart.mockReturnValueOnce(merge.promise);
    const { quantities, showAccountCart, showGuestCart } = await loadPage();
    showAccountCart("asha");
    showGuestCart();
    expect(quantities()).toEqual([[20, 2]]);

    merge.resolve({ ok: true });
    await settle();

    expect(quantities()).toEqual([]);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(getAccountCart).not.toHaveBeenCalled();
  });

  it("doesn't touch the next user's cart when it succeeds late", async () => {
    const merge = defer<ChangeAccountCartResult>();
    mergeGuestCart.mockReturnValueOnce(merge.promise);
    const { quantities, showAccountCart } = await loadPage();
    showAccountCart("asha");

    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(11, 1)] });
    showAccountCart("ravi");
    expect(quantities()).toEqual([]);
    await settle();
    merge.resolve({ ok: true });
    await settle();

    expect(quantities()).toEqual([[11, 1]]);
  });

  it("sends nothing when there is no guest cart", async () => {
    saveCopy(GUEST_KEY, [], null);
    await loadPageAs("asha", []);
    saved.delete(GUEST_KEY);
    await loadPageAs("asha", []);

    expect(mergeGuestCart).not.toHaveBeenCalled();
  });

  it("still loads the account cart when the browser blocks localStorage", async () => {
    vi.stubGlobal("window", {
      get localStorage() {
        throw new Error("blocked");
      },
      addEventListener: () => {},
    });
    const { quantities } = await loadPageAs("asha", [makeItem(10, 1)]);

    expect(mergeGuestCart).not.toHaveBeenCalled();
    expect(quantities()).toEqual([[10, 1]]);
  });

  it("tries a failed merge again on the next load", async () => {
    mergeGuestCart.mockResolvedValueOnce({ ok: false });
    const { quantities, loadAccountCart } = await loadPageAs("asha", []);
    getAccountCart.mockResolvedValue({ ok: true, items: [makeItem(20, 2)] });

    loadAccountCart();
    await settle();

    expect(mergeGuestCart).toHaveBeenCalledTimes(2);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(quantities()).toEqual([[20, 2]]);
  });

  it("keeps items added after a merge whose reply was lost", async () => {
    // The server takes the cart, but the browser never hears of it.
    mergeGuestCart.mockRejectedValueOnce(new Error("reply lost"));
    const { useCart, showAccountCart, showGuestCart } = await loadPageAs("asha", []);
    showGuestCart();
    useCart.getState().addItem(product, variant, 1);

    showAccountCart("asha");
    await settle();

    const [first, second, third] = mergeGuestCart.mock.calls;
    expect(second).toEqual([first[0], guestLines]);
    expect(third[1]).toEqual([{ variantId: 10, quantity: 1 }]);
    expect(third[0]).not.toBe(first[0]);
    expect(mergeGuestCart).toHaveBeenCalledTimes(3);
    expect(saved.has(GUEST_KEY)).toBe(false);
  });

  it("doesn't send an item the guest removed after a failed merge", async () => {
    saveCopy(GUEST_KEY, [makeItem(20, 2), makeItem(21, 1)], null);
    mergeGuestCart.mockResolvedValueOnce({ ok: false });
    const { useCart, showAccountCart, showGuestCart } = await loadPageAs("asha", []);
    showGuestCart();
    useCart.getState().removeItem("1-20");

    showAccountCart("asha");
    await settle();

    const [first, second] = mergeGuestCart.mock.calls;
    expect(second).toEqual([first[0], [{ variantId: 21, quantity: 1 }]]);
    expect(mergeGuestCart).toHaveBeenCalledTimes(2);
  });

  it("keeps what is added after a log out during the merge", async () => {
    const merge = defer<ChangeAccountCartResult>();
    mergeGuestCart.mockReturnValueOnce(merge.promise);
    const { useCart, quantities, showAccountCart, showGuestCart } = await loadPage();
    showAccountCart("asha");
    showGuestCart();
    useCart.getState().addItem(product, variant, 1);
    useCart.getState().updateQuantity("1-20", 3);

    merge.resolve({ ok: true });
    await settle();

    expect(quantities()).toEqual([
      [20, 1],
      [10, 1],
    ]);
    expect(saved.get(GUEST_KEY)).toContain('"variantId":10');
    expect(mergeGuestCart).toHaveBeenCalledTimes(1);
  });
});
