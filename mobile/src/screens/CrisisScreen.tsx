import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import BuddyAvatar from "../components/BuddyAvatar";
import { useBuddyStore } from "../store/buddyStore";
import { crisisApi } from "../api/endpoints";

interface Resource {
  name: string;
  number?: string;
  url?: string;
  description: string;
}

export default function CrisisScreen() {
  const navigation = useNavigation();
  const { setBuddyState } = useBuddyStore();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setBuddyState("crisis_alert");
    setLoading(true);
    crisisApi
      .report()
      .catch(() => {})
      .finally(() =>
        crisisApi
          .getResources()
          .then((res) => setResources(res.data.resources))
          .catch(() => {})
          .finally(() => setLoading(false))
      );
  }, []);

  function callNumber(number: string) {
    Linking.openURL(`tel:${number.replace(/[^0-9+]/g, "")}`);
  }

  function openUrl(url: string) {
    Linking.openURL(url);
  }

  return (
    <LinearGradient colors={["#FFF1F2", "#FEE2E2"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <BuddyAvatar state="crisis_alert" size={180} />

          <Text style={styles.headline}>Buddy is worried about you.</Text>
          <Text style={styles.body}>
            You deserve immediate support right now. Please reach out to someone you trust or
            contact emergency support in your area.
          </Text>

          {loading ? (
            <ActivityIndicator color="#EF4444" style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.resourcesList}>
              {resources.map((r, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.resourceCard}
                  onPress={() => (r.number ? callNumber(r.number) : r.url ? openUrl(r.url) : null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.resourceName}>{r.name}</Text>
                  {r.number && <Text style={styles.resourceNumber}>{r.number}</Text>}
                  <Text style={styles.resourceDesc}>{r.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.groundingBtn}
              onPress={() => {
                setBuddyState("stressed_calm");
                navigation.navigate("Main" as any);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.groundingText}>🌿 Start Grounding Exercise</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.safeBtn}
              onPress={() => {
                setBuddyState("idle");
                navigation.navigate("Main" as any);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.safeBtnText}>✓ I Am Safe Now</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 48, paddingTop: 16, alignItems: "center" },
  headline: {
    fontSize: 24,
    fontWeight: "800",
    color: "#991B1B",
    textAlign: "center",
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    color: "#374151",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  resourcesList: { width: "100%", gap: 12, marginBottom: 28 },
  resourceCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 16,
    gap: 4,
    shadowColor: "#EF4444",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  resourceName: { fontSize: 15, fontWeight: "700", color: "#374151" },
  resourceNumber: { fontSize: 18, fontWeight: "800", color: "#EF4444" },
  resourceDesc: { fontSize: 13, color: "#6B7280" },
  actions: { width: "100%", gap: 12 },
  groundingBtn: {
    backgroundColor: "#B8E4C9",
    paddingVertical: 14,
    borderRadius: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  groundingText: { fontSize: 16, fontWeight: "700", color: "#065F46" },
  safeBtn: {
    backgroundColor: "#C4956A",
    paddingVertical: 16,
    borderRadius: 32,
    alignItems: "center",
    shadowColor: "#C4956A",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  safeBtnText: { fontSize: 17, fontWeight: "800", color: "#FFF" },
});
