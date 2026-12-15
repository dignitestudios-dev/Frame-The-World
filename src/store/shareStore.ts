import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "@/lib/mock";
import type { BrandKit } from "@/store/brandStore";

export type SharedPhoto = { id: string; url: string; caption: string };

export type SharedBoard = {
  token: string;
  frameId: string;
  title: string;
  location: string;
  cover: string;
  photos: SharedPhoto[];
  message: string;
  brand: BrandKit;
  createdAt: string;
  expiresAt: string | null;
  revoked: boolean;
  views: number;
  uniqueViewers: number;
  lastViewedAt: string | null;
};

type ShareState = {
  boards: SharedBoard[];
  createBoard: (
    input: Omit<
      SharedBoard,
      "token" | "createdAt" | "revoked" | "views" | "uniqueViewers" | "lastViewedAt"
    >,
  ) => SharedBoard;
  importBoard: (board: SharedBoard) => void;
  revoke: (token: string) => void;
  restore: (token: string) => void;
  remove: (token: string) => void;
  recordView: (token: string) => void;
};

export const useShareStore = create<ShareState>()(
  persist(
    (set) => ({
      boards: [],
      createBoard: (input) => {
        const board: SharedBoard = {
          ...input,
          token: `${uid("b").replace("b_", "")}${Math.random().toString(36).slice(2, 8)}`,
          createdAt: new Date().toISOString(),
          revoked: false,
          views: 0,
          uniqueViewers: 0,
          lastViewedAt: null,
        };
        set((s) => ({ boards: [board, ...s.boards] }));
        return board;
      },
      importBoard: (board) => set((s) => ({ boards: [...s.boards, board] })),
      revoke: (token) =>
        set((s) => ({ boards: s.boards.map((b) => (b.token === token ? { ...b, revoked: true } : b)) })),
      restore: (token) =>
        set((s) => ({ boards: s.boards.map((b) => (b.token === token ? { ...b, revoked: false } : b)) })),
      remove: (token) => set((s) => ({ boards: s.boards.filter((b) => b.token !== token) })),
      recordView: (token) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.token === token
              ? {
                  ...b,
                  views: b.views + 1,
                  uniqueViewers: b.uniqueViewers + (b.views === 0 ? 1 : 0),
                  lastViewedAt: new Date().toISOString(),
                }
              : b,
          ),
        })),
    }),
    {
      name: "ftw-shared-boards",
      version: 2,
      // v2: demo boards now use the colour sample photos, so drop the stale saved copies.
      migrate: (state) => {
        const st = state as { boards?: SharedBoard[] };
        return { ...st, boards: (st.boards ?? []).filter((b) => !b.token.startsWith("demo")) } as ShareState;
      },
    },
  ),
);
