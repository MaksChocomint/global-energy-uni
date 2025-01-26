import { create } from "zustand";

interface Section {
  id: number;
  name: string;
  subtitle: string | null;
  imageUrl: string | null;
  linkName: string;
  blocks: Block[];
  createdAt: Date;
  updatedAt: Date;
}

interface Block {
  id: number;
  name: string;
  imageUrl: string | null;
  topics: Topic[];
  createdAt: Date;
  updatedAt: Date;
}

interface Topic {
  id: number;
  name: string;
  texts: Text[];
  charts: Chart[];
  createdAt: Date;
  updatedAt: Date;
}

interface Text {
  id: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Chart {
  id: number;
  name: string;
  type: string;
  data: any;
  options: any;
  createdAt: Date;
  updatedAt: Date;
}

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