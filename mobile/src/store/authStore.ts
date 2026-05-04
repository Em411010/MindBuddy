import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  id: string;
  name: string;
  email: string;
  buddyTone: string;
  voiceEnabled?: boolean;
  checkinStreak?: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  setAuth: (token: string, user: User) => Promise<void>;
  autoSetup: (name: string, buddyTone: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,

  setAuth: async (token, user) => {
    await AsyncStorage.setItem("auth_token", token);
    await AsyncStorage.setItem("auth_user", JSON.stringify(user));
    set({ token, user });
  },

  // Silent auto-registration using a device UUID — no password needed from user
  autoSetup: async (name: string, buddyTone: string) => {
    let deviceId = await AsyncStorage.getItem("device_id");
    if (!deviceId) {
      deviceId = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });
      await AsyncStorage.setItem("device_id", deviceId);
    }
    const email = `${deviceId}@mindbuddy.local`;
    const password = deviceId;

    const { default: axios } = await import("axios");
    const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

    let token: string;
    let user: User;

    try {
      // Try register first
      const res = await axios.post(`${API_URL}/api/auth/register`, {
        name,
        email,
        password,
        buddyTone,
      });
      token = res.data.token;
      user = res.data.user ?? { id: deviceId, name, email, buddyTone };
    } catch {
      // Already registered — login instead
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      token = res.data.token;
      // Update name/tone in case they changed
      user = res.data.user ?? { id: deviceId, name, email, buddyTone };
      user.name = name;
      user.buddyTone = buddyTone;
    }

    await AsyncStorage.setItem("auth_token", token);
    await AsyncStorage.setItem("auth_user", JSON.stringify(user));
    set({ token, user });
  },

  logout: async () => {
    await AsyncStorage.removeItem("auth_token");
    await AsyncStorage.removeItem("auth_user");
    set({ token: null, user: null });
  },

  hydrate: async () => {
    try {
      const token = await AsyncStorage.getItem("auth_token");
      const userJson = await AsyncStorage.getItem("auth_user");
      const user = userJson ? JSON.parse(userJson) : null;
      set({ token, user, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
}));

// Hydrate on import
useAuthStore.getState().hydrate();

