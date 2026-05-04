import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import BuddyAvatar from "../components/BuddyAvatar";
import { useBuddyStore } from "../store/buddyStore";

const ACTIVITIES = [
  {
    id: "breathing",
    title: "Paw Breathing",
    emoji: "🐾",
    desc: "Breathe in for 4, hold for 4, out for 4.",
    buddyState: "stressed_calm" as const,
    color: "#B8D4E8",
  },
  {
    id: "grounding",
    title: "Grounding Exercise",
    emoji: "🌿",
    desc: "Name 5 things you see, 4 you hear, 3 you can touch.",
    buddyState: "idle" as const,
    color: "#B8E4C9",
  },
  {
    id: "gratitude",
    title: "Gratitude Prompt",
    emoji: "💛",
    desc: "What are 3 small things you're grateful for today?",
    buddyState: "happy" as const,
    color: "#F5D77E",
  },
  {
    id: "break",
    title: "Study Break Timer",
    emoji: "⏰",
    desc: "Take a 5-minute break. You deserve it.",
    buddyState: "celebrate" as const,
    color: "#F5B8C4",
  },
  {
    id: "sleep",
    title: "Sleep Wind-down",
    emoji: "🌙",
    desc: "Dim your screen, relax your body, let go of the day.",
    buddyState: "sleep" as const,
    color: "#C4B5FD",
  },
  {
    id: "water",
    title: "Drink Water 💧",
    emoji: "💧",
    desc: "Go grab a glass of water right now. Your body will thank you.",
    buddyState: "happy" as const,
    color: "#93C5FD",
  },
];

export default function CalmCornerScreen() {
  const { buddyState, setBuddyState } = useBuddyStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  function selectActivity(act: typeof ACTIVITIES[0]) {
    setActiveId(act.id);
    setBuddyState(act.buddyState);
  }

  const active = ACTIVITIES.find((a) => a.id === activeId);

  return (
    <LinearGradient colors={["#FFF8F0", "#B8D4E822"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>🌿 Calm Corner</Text>
          <Text style={styles.subtitle}>Choose what you need right now.</Text>

          <View style={styles.avatarRow}>
            <BuddyAvatar state={buddyState} size={140} />
          </View>

          {active && (
            <View style={[styles.activeCard, { backgroundColor: active.color + "44" }]}>
              <Text style={styles.activeEmoji}>{active.emoji}</Text>
              <Text style={styles.activeTitle}>{active.title}</Text>
              <Text style={styles.activeDesc}>{active.desc}</Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => {
                  setActiveId(null);
                  setBuddyState("idle");
                }}
              >
                <Text style={styles.closeBtnText}>✓ Done</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.grid}>
            {ACTIVITIES.map((act) => (
              <TouchableOpacity
                key={act.id}
                style={[
                  styles.card,
                  { borderLeftColor: act.color, borderLeftWidth: 4 },
                  activeId === act.id && styles.cardActive,
                ]}
                onPress={() => selectActivity(act)}
                activeOpacity={0.8}
              >
                <Text style={styles.cardEmoji}>{act.emoji}</Text>
                <Text style={styles.cardTitle}>{act.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 16 },
  title: { fontSize: 28, fontWeight: "800", color: "#374151" },
  subtitle: { fontSize: 15, color: "#6B7280", marginBottom: 8 },
  avatarRow: { alignItems: "center", marginVertical: 8 },
  activeCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
    gap: 8,
  },
  activeEmoji: { fontSize: 40 },
  activeTitle: { fontSize: 20, fontWeight: "800", color: "#374151" },
  activeDesc: { fontSize: 15, color: "#374151", textAlign: "center", lineHeight: 22 },
  closeBtn: {
    marginTop: 8,
    backgroundColor: "#C4956A",
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 20,
  },
  closeBtnText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    width: "47%",
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 16,
    gap: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardActive: { shadowOpacity: 0.12, elevation: 5 },
  cardEmoji: { fontSize: 28 },
  cardTitle: { fontSize: 13, fontWeight: "700", color: "#374151" },
});
