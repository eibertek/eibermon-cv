import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale } from "@/data/i18n";
type Journal = { caught: number[]; read: string[]; locale: Locale };
export const useJournal = create<Journal>()(
  persist<Journal>(() => ({ caught: [], read: [], locale: "es" }), {
    name: "eibermon-world-v1",
  }),
);
