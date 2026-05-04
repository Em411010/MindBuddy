import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import BuddyAvatar from "../components/BuddyAvatar";
import { useMoodStore, MoodLog } from "../store/moodStore";
import { moodApi } from "../api/endpoints";

const MOOD_LABELS = ["", "😢", "😴", "🙂", "", "😄"];

// Simple bar chart built with plain View — no external chart library needed
function MoodBarChart({ data }: { data: { x: number; y: number }[] }) {
  const max = 5;
  const barW = Math.floor(280 / (data.length || 1)) - 6;
  return (
    <View style={{ height: 160, flexDirection: "row", alignItems: "flex-end", paddingTop: 8 }}>
      {/* Y labels */}
      <View style={{ justifyContent: "space-between", height: 120, marginRight: 4, paddingBottom: 2 }}>
        {["😄", "", "🙂", "😴", "😢"].map((e, i) => (
          <Text key={i} style={{ fontSize: 11, color: "#9CA3AF" }}>{e}</Text>
        ))}
      </View>
      {/* Bars */}
      <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", height: 120 }}>
        {data.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", height: 120 }}>
            <View
              style={{
                width: Math.max(barW, 8),
                height: Math.round((d.y / max) * 108),
                backgroundColor: "#C4956A",
                borderRadius: 4,
                opacity: 0.85,
              }}
            />
            <Text style={{ fontSize: 9, color: "#9CA3AF", marginTop: 3 }}>D{d.x}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}


const MOOD_TO_VALUE: Record<string, number> = {
  great: 5,
  okay: 3,
  tired: 2,
  stressed: 1,
  sad: 1,
  lonely: 2,
};

const MOOD_EMOJI: Record<string, string> = {
  great: "😄",
  okay: "🙂",
  tired: "😴",
  stressed: "😰",
  sad: "😢",
  lonely: "🥺",
};

const BUDDY_REFLECTIONS: Record<string, string> = {
  joy: "You had a bright week! Buddy is so happy for you 💛",
  sadness: "It's been a tough week. Buddy is right here beside you 🐾",
  fear: "You've been carrying a lot. Take it one breath at a time.",
  anger: "Some big feelings this week. It's okay to feel them.",
  neutral: "A steady week. Buddy is always here if you need to talk.",
};

export default function MoodDashboardScreen() {
  const { weeklyLogs, mostCommonEmotion, topTriggers, checkinStreak, setWeekly } = useMoodStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    moodApi
      .getWeekly()
      .then((res) => setWeekly(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const chartData = weeklyLogs.map((log, i) => ({
    x: i + 1,
    y: MOOD_TO_VALUE[log.mood] || 3,
  }));

  const reflection = BUDDY_REFLECTIONS[mostCommonEmotion || "neutral"] || BUDDY_REFLECTIONS.neutral;

  return (
    <LinearGradient colors={["#FFF8F0", "#FFF8F0"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>📊 Mood Dashboard</Text>

          {loading ? (
            <ActivityIndicator color="#C4956A" style={{ marginTop: 40 }} />
          ) : (
            <>
              {/* Streak */}
              <View style={styles.streakCard}>
                <Text style={styles.streakNum}>{checkinStreak}</Text>
                <Text style={styles.streakLabel}>day streak 🔥</Text>
              </View>

              {/* Weekly Chart */}
              <View style={styles.chartCard}>
                <Text style={styles.cardTitle}>Weekly Mood</Text>
                {chartData.length > 0 ? (
                  <MoodBarChart data={chartData} />
                ) : (
                  <Text style={styles.emptyChart}>No check-ins this week yet. Start today! 🐾</Text>
                )}
              </View>

              {/* Most Common Emotion */}
              {mostCommonEmotion && (
                <View style={styles.infoCard}>
                  <Text style={styles.infoLabel}>Most common emotion this week</Text>
                  <Text style={[styles.infoValue, { textTransform: "capitalize" }]}>
                    {mostCommonEmotion}
                  </Text>
                </View>
              )}

              {/* Top Triggers */}
              {topTriggers.length > 0 && (
                <View style={styles.infoCard}>
                  <Text style={styles.infoLabel}>Top triggers</Text>
                  {topTriggers.map((t, i) => (
                    <Text key={i} style={styles.triggerItem}>
                      • {t}
                    </Text>
                  ))}
                </View>
              )}

              {/* Buddy Reflection */}
              <View style={styles.reflectionCard}>
                <BuddyAvatar state="idle" size={80} />
                <Text style={styles.reflectionText}>{reflection}</Text>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 16 },
  title: { fontSize: 28, fontWeight: "800", color: "#374151", marginBottom: 20 },
  streakCard: {
    backgroundColor: "#F5D77E",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  streakNum: { fontSize: 48, fontWeight: "900", color: "#92400E" },
  streakLabel: { fontSize: 16, fontWeight: "600", color: "#92400E" },
  chartCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginBottom: 4 },
  emptyChart: { color: "#9CA3AF", textAlign: "center", paddingVertical: 24, fontSize: 14 },
  infoCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    gap: 4,
  },
  infoLabel: { fontSize: 13, color: "#9CA3AF", fontWeight: "600" },
  infoValue: { fontSize: 18, fontWeight: "800", color: "#C4956A" },
  triggerItem: { fontSize: 14, color: "#374151" },
  reflectionCard: {
    backgroundColor: "#B8D4E833",
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#B8D4E8",
  },
  reflectionText: {
    fontSize: 15,
    color: "#374151",
    textAlign: "center",
    lineHeight: 22,
    fontStyle: "italic",
  },
});
