// The cart and the wishlist each show one of two lists: the guest's, kept only in the browser, or
// the logged-in user's, kept on the server with a copy in the browser for the first paint.
// This is the switching between them, the same for both.

type CopyKeys = { guest: string; account: string };

type PersistedStore<State> = {
  getState: () => State;
  setState: (state: Partial<State>) => unknown;
  // Missing when the browser blocks localStorage.
  persist?: {
    getOptions: () => { name?: string };
    setOptions: (options: { name: string }) => void;
    rehydrate: () => unknown;
    clearStorage: () => void;
  };
};

// Keeps one user's list in the store and on the server the same.
type AccountSync = {
  userId: string;
  start: () => void;
  load: () => void;
  stop: () => void;
};

type Options<State, Sync> = {
  store: PersistedStore<State>;
  keys: CopyKeys;
  getEmptyState: () => Partial<State>;
  createSync: (userId: string) => Sync;
};

// Starting from the account copy when there is one, so its owner doesn't see the guest list first.
export function getInitialKey(keys: CopyKeys) {
  try {
    return window.localStorage.getItem(keys.account) ? keys.account : keys.guest;
  } catch {
    // No localStorage: on the server, or blocked by the browser.
    return keys.guest;
  }
}

export function createAccountMode<
  State extends { userId: string | null },
  Sync extends AccountSync,
>({ store, keys, getEmptyState, createSync }: Options<State, Sync>) {
  // Null in guest mode.
  let sync = resumeAccount();

  // After a page load the account copy is shown at once. Nothing is sent until the session is known.
  function resumeAccount() {
    const { userId } = store.getState();
    return userId ? createSync(userId) : null;
  }

  function openAccountCopy(userId: string, guestState: Partial<State>) {
    store.persist?.setOptions({ name: keys.account });
    store.persist?.rehydrate();

    const copyOwner = store.getState().userId;
    if (copyOwner === userId) return;
    // No copy yet, or one of another user, which is replaced by an empty list.
    const state = copyOwner === null ? guestState : getEmptyState();
    store.setState({ ...state, userId });
  }

  function openGuestCopy() {
    if (!store.persist) {
      if (store.getState().userId !== null) store.setState(getEmptyState());
      return;
    }
    if (store.persist.getOptions().name === keys.guest) return;

    // Removed before the switch, and the guest list is only read, so neither overwrites the other.
    store.persist.clearStorage();
    store.persist.setOptions({ name: keys.guest });
    store.persist.rehydrate();
  }

  return {
    getSync: () => sync,

    showAccount(userId: string) {
      if (sync?.userId !== userId) {
        // Kept on screen until the account's list has loaded, so it doesn't flash empty.
        const guestState = sync ? getEmptyState() : store.getState();
        sync?.stop();
        openAccountCopy(userId, guestState);
        sync = createSync(userId);
      }
      sync.start();
    },

    showGuest() {
      sync?.stop();
      sync = null;
      openGuestCopy();
    },

    // Says whether there is an account list to load.
    load() {
      sync?.load();
      return sync !== null;
    },
  };
}

// Called once the guest list has been merged into the account's, with the part of the guest state
// that is still only the guest's; null when nothing is left.
export function saveGuestCopy(
  store: PersistedStore<unknown>,
  guestKey: string,
  remaining: object | null,
) {
  if (remaining) {
    const copy = JSON.parse(window.localStorage.getItem(guestKey) ?? "null");
    const state = { ...copy?.state, ...remaining };
    window.localStorage.setItem(guestKey, JSON.stringify({ ...copy, state }));
  } else {
    window.localStorage.removeItem(guestKey);
  }

  // Logged out while waiting: this tab shows the guest list again, and its next change would save
  // the merged items back.
  if (store.persist?.getOptions().name === guestKey) store.persist.rehydrate();
}
