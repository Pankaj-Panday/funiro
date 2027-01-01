import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AccountCartItem } from "@/types/cart/cart.types";

import type { ChangeAccountCartResult, GetAccountCartResult } from "./account-cart";

const getAccountCart = vi.fn<() => Promise<GetAccountCartResult>>();
const setAccountCartItem =
  vi.fn<(variantId: number, quantity: number) => Promise<ChangeAccountCartResult>>();
const addAccountCartItem =
  vi.fn<(variantId: number, amount: number) => Promise<ChangeAccountCartResult>>();
vi.mock("./account-cart", () => ({ getAccountCart, setAccountCartItem, addAccountCartItem }));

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
  const { useCart } = await import("./cart-store");
  const mode = await import("./cart-mode");
  const quantities = () =>
    useCart.getState().items.map((item) => [item.variantId, item.quantity] as const);
  return { useCart, quantities, ...mode };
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

  it("leaves the guest cart alone and shows it again after a log out", async () => {
    saveCopy(GUEST_KEY, [makeItem(20, 1)], null);
    const guestCopy = saved.get(GUEST_KEY);
    const page = await loadPageAs("asha", [makeItem(10, 1)]);
    expect(page.quantities()).toEqual([[10, 1]]);

    const lateAnswer = defer<GetAccountCartResult>();
    getAccountCart.mockReturnValueOnce(lateAnswer.promise);
    page.loadAccountCart();
    page.showGuestCart();
    lateAnswer.resolve({ ok: true, items: [makeItem(10, 7)] });
    await settle();

    expect(page.quantities()).toEqual([[20, 1]]);
    expect(saved.get(GUEST_KEY)).toBe(guestCopy);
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
  });

  it("writes nothing back when another tab logs out", async () => {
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
