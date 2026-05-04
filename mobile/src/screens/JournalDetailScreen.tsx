import React from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useJournalStore } from "../store/journalStore";

type Route = RouteProp<RootStackParamList, "JournalDetail">;

export default function JournalDetailScreen() {
  const navigation = useNavigation();
  const { params } = useRoute<Route>();
  const { entries } = useJournalStore();
  const entry = entries.find((e) => e._id === params.entryId);

  if (!entry) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Entry not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <LinearGradient colors={["#FFF8F0", "#FFF8F0"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>{entry.title || "Journal Entry"}</Text>
          <Text style={styles.date}>{new Date(entry.createdAt).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</Text>

          {entry.mood && (
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Mood: {entry.mood}</Text>
              </View>
              {entry.emotion && (
                <View style={[styles.badge, styles.badge2]}>
                  <Text style={styles.badgeText2}>Emotion: {entry.emotion}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>What you shared</Text>
            <Text style={styles.body}>{entry.originalText}</Text>
          </View>

          {entry.summary && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Buddy's summary</Text>
              <Text style={styles.body}>{entry.summary}</Text>
            </View>
          )}

          {entry.trigger && (
            <View style={styles.highlightBox}>
              <Text style={styles.highlightLabel}>Main trigger</Text>
              <Text style={styles.highlightText}>{entry.trigger}</Text>
            </View>
          )}

          {entry.suggestion && (
            <View style={[styles.highlightBox, styles.suggestionBox]}>
              <Text style={styles.highlightLabel}>🐾 Buddy's suggestion</Text>
              <Text style={styles.highlightText}>{entry.suggestion}</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 48, paddingTop: 16 },
  back: { marginBottom: 12 },
  backText: { color: "#C4956A", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 26, fontWeight: "800", color: "#374151", marginBottom: 4 },
  date: { fontSize: 13, color: "#9CA3AF", marginBottom: 16 },
  badgeRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  badge: {
    backgroundColor: "#F5D77E44",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badge2: { backgroundColor: "#B8D4E833" },
  badgeText: { fontSize: 13, fontWeight: "600", color: "#92400E", textTransform: "capitalize" },
  badgeText2: { fontSize: 13, fontWeight: "600", color: "#1E40AF", textTransform: "capitalize" },
  section: { marginBottom: 20 },
  sectionLabel: { fontSize: 13, fontWeight: "700", color: "#9CA3AF", marginBottom: 6 },
  body: { fontSize: 15, color: "#374151", lineHeight: 24 },
  highlightBox: {
    backgroundColor: "#B8D4E822",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#B8D4E8",
  },
  suggestionBox: { backgroundColor: "#F5D77E22", borderLeftColor: "#F5D77E" },
  highlightLabel: { fontSize: 13, fontWeight: "700", color: "#6B7280", marginBottom: 6 },
  highlightText: { fontSize: 15, color: "#374151", lineHeight: 22 },
});
