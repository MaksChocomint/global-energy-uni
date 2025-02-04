import { Section } from "@/types/blockTypes";
import { create } from "zustand";

interface SectionStore {
  section: Section | null;
  setSection: (section: Section) => void;
  clearSection: () => void;
}

export const useSectionStore = create<SectionStore>((set) => ({
  section: null,
  setSection: (section) => set({ section }),
  clearSection: () => set({ section: null }),
}));
