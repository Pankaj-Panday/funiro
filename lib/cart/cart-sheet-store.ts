import { create } from "zustand";

type CartSheetState = {
  // The page the sheet was opened on, so going back or forward closes it too.
  openOn: string | null;
  open: (pathname: string) => void;
  close: () => void;
};

// Shared because the header icon and the product page both open the sheet.
export const useCartSheet = create<CartSheetState>()((set) => ({
  openOn: null,
  open: (pathname) => set({ openOn: pathname }),
  close: () => set({ openOn: null }),
}));
