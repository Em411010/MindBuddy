import { create } from "zustand";

export interface JournalEntry {
  _id: string;
  title?: string;
  summary?: string;
  originalText: string;
  mood?: string;
  emotion?: string;
  trigger?: string;
  suggestion?: string;
  createdAt: string;
}

interface JournalStore {
  entries: JournalEntry[];
  setEntries: (entries: JournalEntry[]) => void;
  addEntry: (entry: JournalEntry) => void;
  removeEntry: (id: string) => void;
}

export const useJournalStore = create<JournalStore>((set) => ({
  entries: [],
  setEntries: (entries) => set({ entries }),
  addEntry: (entry) => set((s) => ({ entries: [entry, ...s.entries] })),
  removeEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e._id !== id) })),
}));
