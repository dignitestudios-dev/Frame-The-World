import { create } from "zustand";

type HelpState = {
  open: boolean;
  prefill: string | null;
  openHelp: (prefill?: string) => void;
  closeHelp: () => void;
  clearPrefill: () => void;
};

export const useHelpStore = create<HelpState>((set) => ({
  open: false,
  prefill: null,
  openHelp: (prefill) => set({ open: true, prefill: prefill ?? null }),
  closeHelp: () => set({ open: false }),
  clearPrefill: () => set({ prefill: null }),
}));
