import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BrandKit = {
  agencyName: string;
  tagline: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  logo: string | null; // data URL
  primary: string;
  secondary: string;
  font: "sans" | "serif";
};

export const DEFAULT_BRAND: BrandKit = {
  agencyName: "Wanderlight Travel",
  tagline: "Journeys, thoughtfully framed",
  phone: "+1 (555) 014-2290",
  email: "hello@wanderlight.travel",
  website: "wanderlight.travel",
  instagram: "@wanderlight.travel",
  logo: null,
  primary: "#0000FE",
  secondary: "#6CACDF",
  font: "sans",
};

type BrandState = {
  brand: BrandKit;
  setBrand: (patch: Partial<BrandKit>) => void;
  reset: () => void;
};

export const useBrandStore = create<BrandState>()(
  persist(
    (set) => ({
      brand: DEFAULT_BRAND,
      setBrand: (patch) => set((s) => ({ brand: { ...s.brand, ...patch } })),
      reset: () => set({ brand: DEFAULT_BRAND }),
    }),
    { name: "ftw-brand" },
  ),
);
