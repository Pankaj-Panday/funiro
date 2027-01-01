type PersistedStore = {
  persist: {
    getOptions: () => { name?: string };
    rehydrate: () => unknown;
  };
};

// Without this, a tab holding an old copy of the store overwrites newer changes from other tabs.
// A removed copy is reread too: rehydrating only reads, while a reset would save again, and so bring
// back the account copy that a log out in another tab has just removed. For this the store's `merge`
// must start from an empty state.
export function syncAcrossTabs(store: PersistedStore) {
  if (typeof window === "undefined") return;

  window.addEventListener("storage", ({ key }) => {
    // The key is null when another tab calls localStorage.clear().
    if (key !== null && key !== store.persist.getOptions().name) return;

    store.persist.rehydrate();
  });
}
