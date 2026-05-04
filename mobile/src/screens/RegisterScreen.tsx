import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { authApi } from "../api/endpoints";
import { useAuthStore } from "../store/authStore";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "Register"> };

const TONES = [
  { value: "gentle", label: "🤍 Gentle" },
  { value: "playful", label: "🎉 Playful" },
  { value: "calm", label: "🌊 Calm" },
  { value: "encouraging", label: "⭐ Encouraging" },
];

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [buddyTone, setBuddyTone] = useState("gentle");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert("Missing fields", "Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Weak password", "Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
        buddyTone,
      });
      await setAuth(res.data.token, res.data.user);
    } catch (error: any) {
      Alert.alert("Registration failed", error.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={["#FFF8F0", "#B8D4E8"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Meet Buddy 🐾</Text>
            <Text style={styles.subtitle}>Create your account to get started</Text>

            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Password (min 8 characters)"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <Text style={styles.label}>Choose Buddy's tone:</Text>
              <View style={styles.toneRow}>
                {TONES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    style={[styles.toneBtn, buddyTone === t.value && styles.toneBtnActive]}
                    onPress={() => setBuddyTone(t.value)}
                  >
                    <Text style={[styles.toneTxt, buddyTone === t.value && styles.toneTxtActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={styles.btn}
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.btnText}>Create Account</Text>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.link}>Already have an account? Sign in</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 32, paddingVertical: 40 },
  title: { fontSize: 30, fontWeight: "800", color: "#C4956A", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6B7280", textAlign: "center", marginBottom: 32 },
  form: { gap: 14, marginBottom: 24 },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    color: "#374151",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 1,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginTop: 4 },
  toneRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  toneBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  toneBtnActive: { backgroundColor: "#C4956A", borderColor: "#C4956A" },
  toneTxt: { fontSize: 13, color: "#6B7280" },
  toneTxtActive: { color: "#FFF", fontWeight: "700" },
  btn: {
    backgroundColor: "#C4956A",
    paddingVertical: 16,
    borderRadius: 32,
    alignItems: "center",
    shadowColor: "#C4956A",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 8,
  },
  btnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  link: { color: "#6B7280", fontSize: 14, textDecorationLine: "underline", textAlign: "center" },
});
