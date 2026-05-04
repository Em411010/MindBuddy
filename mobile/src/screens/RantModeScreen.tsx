import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import BuddyAvatar from "../components/BuddyAvatar";
import { useBuddyStore } from "../store/buddyStore";
import { aiApi, journalApi } from "../api/endpoints";

interface RantResult {
  mood: string;
  trigger: string;
  summary: string;
  suggestion: string;
}

export default function RantModeScreen() {
  const navigation = useNavigation();
  const { buddyState, setBuddyState, setFromEmotion } = useBuddyStore();
  const [rant, setRant] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RantResult | null>(null);

  async function submitRant() {
    if (rant.trim().length < 10) {
      Alert.alert("Too short", "Tell me more! Let it all out.");
      return;
    }
    setLoading(true);
    setBuddyState("thinking");
    try {
      const res = await aiApi.rantSummary(rant);
      setResult(res.data);
      setFromEmotion(res.data.mood === "stressed" ? "fear" : res.data.mood);

      // Auto-save as journal entry
      await journalApi.save({
        originalText: rant,
        title: `Rant — ${new Date().toLocaleDateString()}`,
        summary: res.data.summary,
        mood: res.data.mood,
        trigger: res.data.trigger,
        suggestion: res.data.suggestion,
        buddyState: buddyState,
      });
    } catch {
      Alert.alert("Error", "Buddy had trouble processing. Try again.");
      setBuddyState("idle");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setRant("");
    setResult(null);
    setBuddyState("idle");
  }

  return (
    <LinearGradient colors={["#FFF8F0", "#F5D77E22"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>💨 Rant Mode</Text>
          <Text style={styles.subtitle}>Let it all out. Buddy is listening.</Text>

          <View style={styles.avatarRow}>
            <BuddyAvatar state={buddyState} size={140} />
          </View>

          {!result ? (
            <>
              <TextInput
                style={styles.rantInput}
                multiline
                placeholder="Type everything you're feeling right now... no filters."
                placeholderTextColor="#9CA3AF"
                value={rant}
                onChangeText={(t) => {
                  setRant(t);
                  if (t.length > 0) setBuddyState("listening");
                }}
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={styles.btn}
                onPress={submitRant}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.btnText}>Tell Buddy 🐾</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>Here's what Buddy noticed:</Text>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Detected Mood</Text>
                <Text style={styles.resultValue}>{result.mood}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Main Trigger</Text>
                <Text style={styles.resultValue}>{result.trigger}</Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.summaryLabel}>Summary</Text>
              <Text style={styles.summaryText}>{result.summary}</Text>
              <View style={styles.suggestionCard}>
                <Text style={styles.suggestionTitle}>🐾 Small Step</Text>
                <Text style={styles.suggestionText}>{result.suggestion}</Text>
              </View>
              <Text style={styles.savedNote}>✓ Saved to your journal</Text>
              <TouchableOpacity style={styles.resetBtn} onPress={reset}>
                <Text style={styles.resetText}>Rant Again</Text>
              </TouchableOpacity>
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
  scroll: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 16 },
  backBtn: { marginBottom: 8 },
  backText: { color: "#C4956A", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 28, fontWeight: "800", color: "#374151" },
  subtitle: { fontSize: 15, color: "#6B7280", marginTop: 4, marginBottom: 8 },
  avatarRow: { alignItems: "center", marginVertical: 8 },
  rantInput: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 18,
    fontSize: 15,
    color: "#374151",
    minHeight: 180,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
    lineHeight: 22,
  },
  btn: {
    backgroundColor: "#C4956A",
    paddingVertical: 16,
    borderRadius: 32,
    alignItems: "center",
    shadowColor: "#C4956A",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  resultCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    gap: 12,
  },
  resultTitle: { fontSize: 17, fontWeight: "700", color: "#374151" },
  resultRow: { flexDirection: "row", justifyContent: "space-between" },
  resultLabel: { fontSize: 14, color: "#9CA3AF" },
  resultValue: { fontSize: 14, fontWeight: "700", color: "#C4956A", textTransform: "capitalize" },
  divider: { height: 1, backgroundColor: "#F3F4F6" },
  summaryLabel: { fontSize: 14, color: "#9CA3AF", fontWeight: "600" },
  summaryText: { fontSize: 15, color: "#374151", lineHeight: 22 },
  suggestionCard: {
    backgroundColor: "#B8D4E822",
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#B8D4E8",
  },
  suggestionTitle: { fontSize: 14, fontWeight: "700", color: "#1E40AF", marginBottom: 4 },
  suggestionText: { fontSize: 14, color: "#374151", lineHeight: 20 },
  savedNote: { fontSize: 13, color: "#10B981", textAlign: "center" },
  resetBtn: { alignItems: "center", paddingVertical: 8 },
  resetText: { color: "#C4956A", fontWeight: "600", textDecorationLine: "underline" },
});
