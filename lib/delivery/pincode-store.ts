import { create } from "zustand";
import { persist } from "zustand/middleware";

type PincodeState = {
  // The last pincode that got an estimate, so every product page can check it again.
  pincode: string | null;
  save: (pincode: string) => void;
};

export const usePincode = create<PincodeState>()(
  persist(
    (set) => ({
      pincode: null,
      save: (pincode) => set({ pincode }),
    }),
    { name: "funiro-pincode" },
  ),
);
