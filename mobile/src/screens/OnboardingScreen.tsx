import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../store/authStore";
import BuddyAvatar from "../components/BuddyAvatar";

const TONES = [
  { id: "gentle", label: "Gentle", emoji: "🤗", desc: "Soft and nurturing" },
  { id: "playful", label: "Playful", emoji: "🐾", desc: "Fun and lighthearted" },
  { id: "calm", label: "Calm", emoji: "🌿", desc: "Peaceful and steady" },
  { id: "encouraging", label: "Encouraging", emoji: "⭐", desc: "Motivated and uplifting" },
];

export default function OnboardingScreen() {
  const { autoSetup } = useAuthStore();
  const [name, setName] = useState("");
  const [selectedTone, setSelectedTone] = useState("gentle");
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    if (!name.trim()) {
      Alert.alert("Hey!", "Please tell me your name first 🐾");
      return;
    }
    setLoading(true);
    try {
      await autoSetup(name.trim(), selectedTone);
    } catch {
      Alert.alert("Connection Error", "Could not connect to the server. Make sure your backend is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarContainer}>
            <BuddyAvatar state="idle" size={160} />
          </View>
          <Text style={styles.title}>Hi there! I am Buddy</Text>
          <Text style={styles.subtitle}>
            Your personal emotional support companion.{"\n"}Let us get to know each other!
          </Text>

          <Text style={styles.label}>What should I call you?</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name..."
            placeholderTextColor="#C4B5A5"
            value={name}
            onChangeText={setName}
            maxLength={30}
            autoCapitalize="words"
            returnKeyType="done"
          />

          <Text style={styles.label}>How should Buddy talk to you?</Text>
          <View style={styles.tonesGrid}>
            {TONES.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.toneCard, selectedTone === t.id && styles.toneCardActive]}
                onPress={() => setSelectedTone(t.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.toneEmoji}>{t.emoji}</Text>
                <Text style={[styles.toneName, selectedTone === t.id && styles.toneNameActive]}>{t.label}</Text>
                <Text style={styles.toneDesc}>{t.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleStart}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Meet Buddy</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  scroll: { flexGrow: 1, padding: 24, alignItems: "center" },
  avatarContainer: { marginTop: 8, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: "700", color: "#5C3D2E", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#9C7B6B", textAlign: "center", lineHeight: 22, marginBottom: 28 },
  label: { fontSize: 16, fontWeight: "600", color: "#5C3D2E", alignSelf: "flex-start", marginBottom: 8 },
  input: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#F5D77E",
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: "#3D2B1F",
    marginBottom: 24,
  },
  tonesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, width: "100%", marginBottom: 28 },
  toneCard: {
    width: "47%",
    backgroundColor: "#FFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#EDE0D4",
    padding: 14,
    alignItems: "center",
  },
  toneCardActive: { borderColor: "#C4956A", backgroundColor: "#FFF3E6" },
  toneEmoji: { fontSize: 28, marginBottom: 4 },
  toneName: { fontSize: 15, fontWeight: "600", color: "#7A5C4A", marginBottom: 2 },
  toneNameActive: { color: "#C4956A" },
  toneDesc: { fontSize: 12, color: "#B09080", textAlign: "center" },
  button: {
    width: "100%",
    backgroundColor: "#C4956A",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 16,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "700" },
});