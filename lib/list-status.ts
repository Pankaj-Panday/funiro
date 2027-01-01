import { create } from "zustand";

// Whether a list on screen is the real one yet, so the page doesn't call it empty too early.
// A store of its own, because every change to the list's store is saved in the browser.
type ListStatus = { status: "pending" | "ready" | "failed" };

export const createListStatus = () => create<ListStatus>()(() => ({ status: "pending" }));

// Once the list has been ready, a later failed load changes nothing.
export function markListFailed(store: ReturnType<typeof createListStatus>) {
  if (store.getState().status === "pending") store.setState({ status: "failed" });
}
