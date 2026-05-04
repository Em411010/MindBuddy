import { create } from "zustand";

export interface MoodLog {
  _id: string;
  mood: string;
  emotion: string;
  intensity: number;
  trigger?: string;
  note?: string;
  createdAt: string;
}

interface MoodStore {
  weeklyLogs: MoodLog[];
  mostCommonEmotion: string | null;
  topTriggers: string[];
  checkinStreak: number;
  setWeekly: (data: {
    logs: MoodLog[];
    mostCommonEmotion: string;
    topTriggers: string[];
    checkinStreak: number;
  }) => void;
}

export const useMoodStore = create<MoodStore>((set) => ({
  weeklyLogs: [],
  mostCommonEmotion: null,
  topTriggers: [],
  checkinStreak: 0,
  setWeekly: (data) =>
    set({
      weeklyLogs: data.logs,
      mostCommonEmotion: data.mostCommonEmotion,
      topTriggers: data.topTriggers,
      checkinStreak: data.checkinStreak,
    }),
}));
