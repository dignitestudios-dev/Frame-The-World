import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "@/lib/mock";

export type ScheduledPost = {
  id: string;
  thumbnail: string;
  platform: string;
  caption: string;
  scheduledFor: string; // ISO
  status: "scheduled" | "published";
  createdAt: string;
};

type ScheduleState = {
  items: ScheduledPost[];
  add: (item: Omit<ScheduledPost, "id" | "status" | "createdAt">) => void;
  remove: (id: string) => void;
};

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((s) => ({
          items: [
            {
              ...item,
              id: uid("s"),
              status: "scheduled",
              createdAt: new Date().toISOString(),
            },
            ...s.items,
          ],
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
    }),
    { name: "ftw-scheduled" },
  ),
);
