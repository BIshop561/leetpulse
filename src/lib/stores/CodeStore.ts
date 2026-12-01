import { create } from "zustand";

type CodeState = {
  code: string;
  setCode: (c: string) => void;
  pendingSubmit: boolean; // FR-2.6: true only after Submit is clicked
  setPendingSubmit: (p: boolean) => void;
};

export const useCodeStore = create<CodeState>((set) => ({
  code: "",
  setCode: (c) => set({ code: c }),
  pendingSubmit: false,
  setPendingSubmit: (p) => set({ pendingSubmit: p }),
}));
