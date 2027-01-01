import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ChangeAccountWishlistResult, GetAccountWishlistResult } from "./account-wishlist";

const getAccountWishlist = vi.fn<() => Promise<GetAccountWishlistResult>>();
const setAccountWishlistItem =
  vi.fn<(productId: number, saved: boolean) => Promise<ChangeAccountWishlistResult>>();
const mergeGuestWishlist = vi.fn<(productIds: number[]) => Promise<ChangeAccountWishlistResult>>();
vi.mock("./account-wishlist", () => ({
  getAccountWishlist,
  setAccountWishlistItem,
  mergeGuestWishlist,
}));

const GUEST_KEY = "funiro-wishlist";
const ACCOUNT_KEY = "funiro-account-wishlist";

let saved: Map<string, string>;
let sendStorageEvent: (event: { key: string | null; newValue: string | null }) => void;

const saveCopy = (key: string, ids: number[], userId: string | null) =>
  saved.set(key, JSON.stringify({ state: { ids, userId }, version: 0 }));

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
  const { useWishlist, useWishlistStatus } = await import("./wishlist-store");
  const mode = await import("./wishlist-mode");
  return {
    ids: () => useWishlist.getState().ids,
    status: () => useWishlistStatus.getState().status,
    toggle: useWishlist.getState().toggle,
    ...mode,
  };
}

async function loadPageAs(userId: string, ids: number[]) {
  getAccountWishlist.mockResolvedValue({ ok: true, ids });
  const page = await loadPage();
  page.showAccountWishlist(userId);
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
  getAccountWishlist.mockReset().mockResolvedValue({ ok: true, ids: [] });
  setAccountWishlistItem.mockReset().mockResolvedValue({ ok: true });
  mergeGuestWishlist.mockReset().mockResolvedValue({ ok: true });
});

describe("saving the account wishlist", () => {
  it("sends quick toggles one at a time and only the last state", async () => {
    const { toggle, ids } = await loadPageAs("asha", [1]);
    const first = defer<ChangeAccountWishlistResult>();
    setAccountWishlistItem.mockReturnValueOnce(first.promise);

    toggle(2);
    toggle(3);
    toggle(3);
    toggle(3);
    toggle(1);
    expect(ids()).toEqual([2, 3]);
    await settle();
    expect(setAccountWishlistItem.mock.calls).toEqual([[2, true]]);

    first.resolve({ ok: true });
    await settle();
    expect(setAccountWishlistItem.mock.calls).toEqual([
      [2, true],
      [3, true],
      [1, false],
    ]);
  });

  it("goes back to the server's list when a save fails", async () => {
    const { toggle, ids } = await loadPageAs("asha", [1]);
    setAccountWishlistItem.mockResolvedValueOnce({ ok: false });
    getAccountWishlist.mockResolvedValue({ ok: true, ids: [1, 5] });

    toggle(2);
    expect(ids()).toEqual([1, 2]);
    await settle();

    expect(ids()).toEqual([1, 5]);
  });

  it("goes back to the last confirmed list when the load fails as well", async () => {
    const { toggle, ids } = await loadPageAs("asha", [1]);
    toggle(2);
    await settle();

    setAccountWishlistItem.mockRejectedValue(new Error("offline"));
    getAccountWishlist.mockRejectedValue(new Error("offline"));
    toggle(3);
    toggle(1);
    await settle();

    expect(ids()).toEqual([1, 2]);
  });

  it("still sends a queued change after another tab replaced the list", async () => {
    const { toggle, ids } = await loadPageAs("asha", [1, 2]);
    const oldCopy = saved.get(ACCOUNT_KEY)!;
    const first = defer<ChangeAccountWishlistResult>();
    setAccountWishlistItem.mockReturnValueOnce(first.promise);
    getAccountWishlist.mockResolvedValue({ ok: true, ids: [] });

    toggle(1);
    toggle(2);
    saved.set(ACCOUNT_KEY, oldCopy);
    sendStorageEvent({ key: ACCOUNT_KEY, newValue: oldCopy });
    expect(ids()).toEqual([1, 2]);
    first.resolve({ ok: true });
    await settle();

    expect(setAccountWishlistItem.mock.calls).toEqual([
      [1, false],
      [2, false],
    ]);
    expect(ids()).toEqual([]);
  });
});

describe("loading the account wishlist", () => {
  it("ignores an answer from before a change", async () => {
    const { toggle, ids, loadAccountWishlist } = await loadPageAs("asha", [1]);
    const oldAnswer = defer<GetAccountWishlistResult>();
    getAccountWishlist.mockReturnValueOnce(oldAnswer.promise);

    loadAccountWishlist();
    // The request goes out once the merge step has found nothing to send.
    await settle();
    toggle(2);
    getAccountWishlist.mockResolvedValue({ ok: true, ids: [1, 2, 3] });
    oldAnswer.resolve({ ok: true, ids: [1] });
    expect(ids()).toEqual([1, 2]);
    await settle();

    expect(setAccountWishlistItem.mock.calls).toEqual([[2, true]]);
    expect(ids()).toEqual([1, 2, 3]);
  });

  it("isn't ready until the server has answered", async () => {
    const load = defer<GetAccountWishlistResult>();
    getAccountWishlist.mockReturnValueOnce(load.promise);
    const { status, showAccountWishlist } = await loadPage();
    showAccountWishlist("asha");
    await settle();
    expect(status()).toBe("pending");

    load.resolve({ ok: true, ids: [] });
    await settle();
    expect(status()).toBe("ready");
  });

  it("says when the first load failed, but not when a later one did", async () => {
    getAccountWishlist.mockResolvedValue({ ok: false });
    const { status, showAccountWishlist, loadAccountWishlist } = await loadPage();
    showAccountWishlist("asha");
    await settle();
    expect(status()).toBe("failed");

    getAccountWishlist.mockResolvedValueOnce({ ok: true, ids: [] });
    loadAccountWishlist();
    await settle();
    loadAccountWishlist();
    await settle();
    expect(status()).toBe("ready");
  });
});

describe("switching wishlists", () => {
  it("starts from the account copy and sends nothing until the user is known", async () => {
    saveCopy(GUEST_KEY, [9], null);
    saveCopy(ACCOUNT_KEY, [1], "asha");
    const { toggle, ids, showAccountWishlist } = await loadPage();
    expect(ids()).toEqual([1]);

    toggle(2);
    await settle();
    expect(setAccountWishlistItem).not.toHaveBeenCalled();

    showAccountWishlist("asha");
    await settle();
    expect(setAccountWishlistItem.mock.calls).toEqual([[2, true]]);
  });

  it("drops another user's copy and its unsaved changes", async () => {
    saveCopy(ACCOUNT_KEY, [1], "asha");
    getAccountWishlist.mockResolvedValue({ ok: false });
    const { toggle, ids, showAccountWishlist } = await loadPage();
    toggle(2);

    showAccountWishlist("ravi");
    expect(ids()).toEqual([]);
    await settle();

    expect(ids()).toEqual([]);
    expect(setAccountWishlistItem).not.toHaveBeenCalled();
    expect(saved.get(ACCOUNT_KEY)).not.toContain("asha");
  });

  it("removes the account copy after a log out and ignores late answers", async () => {
    const page = await loadPageAs("asha", [1]);
    const lateAnswer = defer<GetAccountWishlistResult>();
    getAccountWishlist.mockReturnValueOnce(lateAnswer.promise);

    page.loadAccountWishlist();
    page.showGuestWishlist();
    lateAnswer.resolve({ ok: true, ids: [1, 7] });
    await settle();

    expect(page.ids()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
  });

  it("ignores a save that fails after the log out", async () => {
    const { toggle, ids, showGuestWishlist } = await loadPageAs("asha", [1]);
    const save = defer<ChangeAccountWishlistResult>();
    setAccountWishlistItem.mockReturnValueOnce(save.promise);

    toggle(2);
    showGuestWishlist();
    save.resolve({ ok: false });
    await settle();

    expect(ids()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
  });

  it("sends nothing for guests and demo accounts", async () => {
    saveCopy(GUEST_KEY, [9], null);
    const { toggle, ids, status, showGuestWishlist, loadAccountWishlist } = await loadPage();
    showGuestWishlist();

    toggle(2);
    loadAccountWishlist();
    await settle();

    expect(ids()).toEqual([9, 2]);
    expect(status()).toBe("ready");
    expect(saved.get(GUEST_KEY)).toContain("[9,2]");
    expect(getAccountWishlist).not.toHaveBeenCalled();
    expect(setAccountWishlistItem).not.toHaveBeenCalled();
    expect(mergeGuestWishlist).not.toHaveBeenCalled();
  });

  it("writes nothing back when another tab logs out during a save", async () => {
    const { toggle, ids } = await loadPageAs("asha", [1]);
    const save = defer<ChangeAccountWishlistResult>();
    setAccountWishlistItem.mockReturnValueOnce(save.promise);
    getAccountWishlist.mockResolvedValue({ ok: false });
    toggle(2);

    saved.delete(ACCOUNT_KEY);
    sendStorageEvent({ key: ACCOUNT_KEY, newValue: null });
    save.resolve({ ok: false });
    await settle();

    expect(ids()).toEqual([]);
    expect(saved.has(ACCOUNT_KEY)).toBe(false);
  });
});

describe("merging the guest wishlist", () => {
  beforeEach(() => saveCopy(GUEST_KEY, [8, 9], null));

  it("sends it once, then removes it from the browser", async () => {
    const { showAccountWishlist, showGuestWishlist, ids } = await loadPageAs("asha", [1, 8, 9]);
    expect(ids()).toEqual([1, 8, 9]);
    expect(saved.has(GUEST_KEY)).toBe(false);

    showAccountWishlist("asha");
    await settle();
    expect(mergeGuestWishlist.mock.calls).toEqual([[[8, 9]]]);

    showGuestWishlist();
    expect(ids()).toEqual([]);
  });

  it("drops an invalid id instead of merging it forever", async () => {
    saved.set(GUEST_KEY, '{"state":{"ids":[{}],"userId":null},"version":0}');
    // Fails after a few calls, so that an endless merge cannot hang the test.
    mergeGuestWishlist.mockImplementation(async () => ({
      ok: mergeGuestWishlist.mock.calls.length < 4,
    }));

    const { ids } = await loadPageAs("asha", [1]);

    expect(mergeGuestWishlist).toHaveBeenCalledTimes(1);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(ids()).toEqual([1]);
  });

  it("keeps it when the merge fails, and retries on the next page load", async () => {
    mergeGuestWishlist.mockResolvedValueOnce({ ok: false });
    await loadPageAs("asha", [1]);
    expect(saved.has(GUEST_KEY)).toBe(true);

    await loadPageAs("asha", [1]);
    expect(mergeGuestWishlist.mock.calls).toEqual([[[8, 9]], [[8, 9]]]);
    expect(saved.has(GUEST_KEY)).toBe(false);
  });

  it("goes before the queued changes and the load", async () => {
    saveCopy(ACCOUNT_KEY, [1], "asha");
    const merge = defer<ChangeAccountWishlistResult>();
    mergeGuestWishlist.mockReturnValueOnce(merge.promise);
    const { toggle, showAccountWishlist } = await loadPage();
    toggle(8);

    showAccountWishlist("asha");
    await settle();
    expect(mergeGuestWishlist).toHaveBeenCalledTimes(1);
    expect(setAccountWishlistItem).not.toHaveBeenCalled();
    expect(getAccountWishlist).not.toHaveBeenCalled();

    merge.resolve({ ok: true });
    await settle();
    expect(setAccountWishlistItem.mock.calls).toEqual([[8, true]]);
    expect(getAccountWishlist).toHaveBeenCalled();
  });

  it("keeps the guest hearts on screen until the account wishlist has loaded", async () => {
    const load = defer<GetAccountWishlistResult>();
    getAccountWishlist.mockReturnValueOnce(load.promise);
    const { ids, showAccountWishlist } = await loadPage();

    showAccountWishlist("asha");
    await settle();
    expect(ids()).toEqual([8, 9]);

    load.resolve({ ok: true, ids: [1, 8, 9] });
    await settle();
    expect(ids()).toEqual([1, 8, 9]);
  });

  it("tries a failed merge again on the next load", async () => {
    mergeGuestWishlist.mockResolvedValueOnce({ ok: false });
    const { ids, loadAccountWishlist } = await loadPageAs("asha", [1]);
    getAccountWishlist.mockResolvedValue({ ok: true, ids: [1, 8, 9] });

    loadAccountWishlist();
    await settle();

    expect(mergeGuestWishlist).toHaveBeenCalledTimes(2);
    expect(saved.has(GUEST_KEY)).toBe(false);
    expect(ids()).toEqual([1, 8, 9]);
  });

  it("keeps a heart added after a log out during the merge", async () => {
    const merge = defer<ChangeAccountWishlistResult>();
    mergeGuestWishlist.mockReturnValueOnce(merge.promise);
    const { toggle, ids, showAccountWishlist, showGuestWishlist } = await loadPage();
    showAccountWishlist("asha");
    showGuestWishlist();
    toggle(7);

    merge.resolve({ ok: true });
    await settle();

    expect(ids()).toEqual([7]);
    expect(saved.get(GUEST_KEY)).toContain("[7]");
    expect(mergeGuestWishlist).toHaveBeenCalledTimes(1);
  });
});
