import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import BuddyAvatar from "../components/BuddyAvatar";
import { useBuddyStore } from "../store/buddyStore";
import { useMoodStore } from "../store/moodStore";
import { moodApi } from "../api/endpoints";

const MOODS = [
  { value: "great", label: "Great", emoji: "😄" },
  { value: "okay", label: "Okay", emoji: "🙂" },
  { value: "tired", label: "Tired", emoji: "😴" },
  { value: "stressed", label: "Stressed", emoji: "😰" },
  { value: "sad", label: "Sad", emoji: "😢" },
  { value: "lonely", label: "Lonely", emoji: "🥺" },
];

export default function DailyCheckinScreen() {
  const navigation = useNavigation();
  const { buddyState, setBuddyState } = useBuddyStore();
  const { setWeekly } = useMoodStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState(0);

  async function submitCheckin() {
    if (!selected) {
      Alert.alert("Pick a mood", "Tap how your heart feels today.");
      return;
    }
    setLoading(true);
    setBuddyState("thinking");
    try {
      const res = await moodApi.checkin({ mood: selected });
      const { buddyState: bs, checkinStreak, celebrate } = res.data;
      setBuddyState(celebrate ? "celebrate" : bs);
      setStreak(checkinStreak);
      setDone(true);

      // Refresh weekly data
      moodApi.getWeekly().then((r) => setWeekly(r.data)).catch(() => {});
    } catch {
      Alert.alert("Error", "Could not save check-in. Try again.");
      setBuddyState("idle");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <LinearGradient colors={["#FFF8F0", "#B8E4C9"]} style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.doneContainer}>
            <BuddyAvatar state="celebrate" size={200} />
            <Text style={styles.doneTitle}>Paw Check-In complete! 🎉</Text>
            <Text style={styles.doneStreak}>{streak} day streak 🔥</Text>
            <Text style={styles.doneSub}>Buddy is proud of you for checking in today!</Text>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => {
                setDone(false);
                setSelected(null);
                setBuddyState("idle");
              }}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#FFF8F0", "#F5D77E22"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <BuddyAvatar state={buddyState} size={160} />
          <Text style={styles.title}>Daily Paw Check-In 🐾</Text>
          <Text style={styles.subtitle}>How's your heart today?</Text>

          <View style={styles.moodGrid}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m.value}
                style={[styles.moodCard, selected === m.value && styles.moodCardSelected]}
                onPress={() => setSelected(m.value)}
                activeOpacity={0.8}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={[styles.moodLabel, selected === m.value && styles.moodLabelSelected]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.btn, !selected && styles.btnDisabled]}
            onPress={submitCheckin}
            disabled={!selected || loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.btnText}>Check In with Buddy</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { flex: 1, alignItems: "center", paddingHorizontal: 24, paddingTop: 16 },
  title: { fontSize: 24, fontWeight: "800", color: "#374151", marginTop: 4 },
  subtitle: { fontSize: 15, color: "#6B7280", marginBottom: 20 },
  moodGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12, marginBottom: 24 },
  moodCard: {
    width: 96,
    height: 96,
    backgroundColor: "#FFF",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 2,
    borderColor: "transparent",
  },
  moodCardSelected: { borderColor: "#C4956A", backgroundColor: "#FFF8F0" },
  moodEmoji: { fontSize: 32 },
  moodLabel: { fontSize: 12, color: "#6B7280", fontWeight: "600" },
  moodLabelSelected: { color: "#C4956A" },
  btn: {
    backgroundColor: "#C4956A",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 32,
    shadowColor: "#C4956A",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    width: "100%",
    alignItems: "center",
  },
  btnDisabled: { backgroundColor: "#D1D5DB", shadowOpacity: 0 },
  btnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  doneContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  doneTitle: { fontSize: 26, fontWeight: "800", color: "#374151", textAlign: "center", marginTop: 8 },
  doneStreak: { fontSize: 20, fontWeight: "700", color: "#C4956A", marginTop: 4 },
  doneSub: { fontSize: 15, color: "#6B7280", textAlign: "center", marginTop: 8, lineHeight: 22 },
  doneBtn: {
    marginTop: 28,
    backgroundColor: "#C4956A",
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 32,
  },
  doneBtnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
