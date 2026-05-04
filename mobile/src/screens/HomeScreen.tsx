import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import BuddyAvatar from "../components/BuddyAvatar";
import { useAuthStore } from "../store/authStore";
import { useBuddyStore } from "../store/buddyStore";
import { useMoodStore } from "../store/moodStore";
import { moodApi } from "../api/endpoints";
import { RootStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MOODS = [
  { id: "calm",        emoji: "😊", label: "Calm",        color: "#D1F5D3", emoji_bg: "#4CAF50" },
  { id: "okay",        emoji: "😐", label: "Okay",        color: "#FFF9C4", emoji_bg: "#FFC107" },
  { id: "stressed",    emoji: "😠", label: "Stressed",    color: "#FFEBE6", emoji_bg: "#FF5722" },
  { id: "sad",         emoji: "😢", label: "Sad",         color: "#E3F0FF", emoji_bg: "#2196F3" },
  { id: "overwhelmed", emoji: "😵", label: "Overwhelmed", color: "#EDE7F6", emoji_bg: "#9C27B0" },
];

const ACTIONS = [
  { screen: "Chat",       icon: "💬", label: "Chat with Buddy", desc: "Talk about anything.",   bg: "#EEF4FF", accent: "#3B82F6" },
  { screen: "RantMode",   icon: "📣", label: "Rant Mode",       desc: "Let it out.",             bg: "#F3EEFF", accent: "#8B5CF6" },
  { screen: "CalmCorner", icon: "🌿", label: "Calm Corner",     desc: "Breathe & reset.",        bg: "#EDFBF0", accent: "#22C55E" },
];

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuthStore();
  const { buddyState, setBuddyState } = useBuddyStore();
  const { checkinStreak, setWeekly } = useMoodStore();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 6) setBuddyState("sleep");
    moodApi.getWeekly().then((res) => setWeekly(res.data)).catch(() => {});
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const buddyMessage =
    buddyState === "sleep" ? "Zzz... resting with you 🌙" : "Hey! I'm here for you 💛";

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{user?.name || "Friend"} 🐾</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.streakPill}>
              <Text style={styles.streakText}>🔥 {checkinStreak} day streak</Text>
            </View>
            <TouchableOpacity style={styles.gearBtn} activeOpacity={0.7}>
              <Ionicons name="settings-outline" size={18} color="#5C3D2E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Buddy ── */}
        <View style={styles.buddySection}>
          <BuddyAvatar state={buddyState} size={190} />
          <View style={styles.speechBubble}>
            <Text style={styles.speechText}>{buddyMessage}</Text>
          </View>
        </View>

        {/* ── Mood picker ── */}
        <View style={styles.moodCard}>
          <Text style={styles.moodTitle}>How are you feeling today?</Text>
          <Text style={styles.moodSub}>It's okay to feel however you feel.</Text>
          <View style={styles.moodRow}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.moodBtn,
                  selectedMood === m.id && { borderColor: m.emoji_bg, borderWidth: 2, backgroundColor: m.color },
                ]}
                onPress={() => setSelectedMood(m.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={styles.moodLabel} numberOfLines={1} adjustsFontSizeToFit>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Quick Actions ── */}
        <View style={styles.actionsRow}>
          {ACTIONS.map((a) => (
            <TouchableOpacity
              key={a.screen}
              style={[styles.actionCard, { backgroundColor: a.bg }]}
              onPress={() => navigation.navigate(a.screen as any)}
              activeOpacity={0.82}
            >
              <Text style={styles.actionIcon}>{a.icon}</Text>
              <Text style={[styles.actionLabel, { color: a.accent }]}>{a.label}</Text>
              <Text style={styles.actionDesc}>{a.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Daily Check-In banner ── */}
        <TouchableOpacity
          style={styles.checkinBanner}
          onPress={() => navigation.navigate("Main" as any)}
          activeOpacity={0.88}
        >
          <View style={styles.checkinIcon}>
            <Text style={{ fontSize: 22 }}>🐾</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.checkinTitle}>Daily Paw Check-In</Text>
            <Text style={styles.checkinSub}>How's your heart today?</Text>
          </View>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color="#92400E" />
          </View>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FAF7F2" },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 6, paddingBottom: 14, justifyContent: "space-between" },

  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  greeting: { fontSize: 14, color: "#9C8778" },
  name: { fontSize: 25, fontWeight: "800", color: "#2D1B0E" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  streakPill: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#F5D77E",
  },
  streakText: { fontSize: 12, fontWeight: "600", color: "#92400E" },
  gearBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EDE0D4",
  },

  /* Buddy */
  buddySection: { alignItems: "center" },
  speechBubble: {
    backgroundColor: "#FFF",
    borderRadius: 22,
    paddingHorizontal: 24,
    paddingVertical: 11,
    marginTop: -14,
    shadowColor: "#C4956A",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  speechText: { fontSize: 15, color: "#5C3D2E", fontWeight: "500" },

  /* Mood */
  moodCard: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  moodTitle: { fontSize: 15, fontWeight: "700", color: "#2D1B0E", marginBottom: 3 },
  moodSub: { fontSize: 12, color: "#9C8778", marginBottom: 12 },
  moodRow: { flexDirection: "row", justifyContent: "space-between" },
  moodBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 2,
    borderWidth: 1.5,
    borderColor: "#F0E8E0",
    backgroundColor: "#FAF7F2",
  },
  moodEmoji: { fontSize: 22, marginBottom: 4 },
  moodLabel: { fontSize: 10, color: "#7A5C4A", fontWeight: "600", textAlign: "center" },

  /* Actions */
  actionsRow: { flexDirection: "row", gap: 8 },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    justifyContent: "flex-end",
    minHeight: 115,
  },
  actionIcon: { fontSize: 26, marginBottom: 6 },
  actionLabel: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  actionDesc: { fontSize: 11, color: "#6B7280", lineHeight: 14 },

  /* Check-in banner */
  checkinBanner: {
    backgroundColor: "#F5D77E",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkinIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FBBF24",
    alignItems: "center",
    justifyContent: "center",
  },
  checkinTitle: { fontSize: 16, fontWeight: "800", color: "#78350F" },
  checkinSub: { fontSize: 12, color: "#92400E", marginTop: 2 },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
