import { create } from "zustand";

export type BuddyState =
  | "idle"
  | "listening"
  | "thinking"
  | "happy"
  | "sad_comfort"
  | "stressed_calm"
  | "angry_calm"
  | "celebrate"
  | "sleep"
  | "crisis_alert";

interface BuddyStore {
  buddyState: BuddyState;
  setBuddyState: (state: BuddyState) => void;
  setFromEmotion: (emotion: string, isCrisis?: boolean) => void;
}

const emotionToDogState: Record<string, BuddyState> = {
  joy: "happy",
  sadness: "sad_comfort",
  fear: "stressed_calm",
  anger: "angry_calm",
  surprise: "thinking",
  disgust: "sad_comfort",
  neutral: "idle",
  stress: "stressed_calm",
  lonely: "sad_comfort",
  crisis: "crisis_alert",
};

export const useBuddyStore = create<BuddyStore>((set) => ({
  buddyState: "idle",

  setBuddyState: (state) => set({ buddyState: state }),

  setFromEmotion: (emotion, isCrisis = false) => {
    if (isCrisis) return set({ buddyState: "crisis_alert" });
    const mapped = emotionToDogState[emotion?.toLowerCase()] || "idle";
    set({ buddyState: mapped });
  },
}));
