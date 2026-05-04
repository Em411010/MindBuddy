import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { journalApi } from "../api/endpoints";
import { useJournalStore, JournalEntry } from "../store/journalStore";
import { RootStackParamList } from "../navigation/AppNavigator";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function JournalScreen() {
  const navigation = useNavigation<Nav>();
  const { entries, setEntries, removeEntry } = useJournalStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    journalApi
      .getAll()
      .then((res) => setEntries(res.data.entries))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function confirmDelete(id: string) {
    Alert.alert("Delete Entry", "Remove this journal entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          journalApi
            .delete(id)
            .then(() => removeEntry(id))
            .catch(() => Alert.alert("Error", "Could not delete entry.")),
      },
    ]);
  }

  const renderEntry = ({ item }: { item: JournalEntry }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("JournalDetail", { entryId: item._id })}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title || "Journal Entry"}
        </Text>
        <TouchableOpacity onPress={() => confirmDelete(item._id)}>
          <Text style={styles.deleteIcon}>🗑</Text>
        </TouchableOpacity>
      </View>
      {item.mood && (
        <View style={styles.moodBadge}>
          <Text style={styles.moodText}>{item.mood}</Text>
        </View>
      )}
      <Text style={styles.summary} numberOfLines={2}>
        {item.summary || item.originalText}
      </Text>
      <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={["#FFF8F0", "#FFF8F0"]} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>📖 Journal</Text>
        </View>
        {loading ? (
          <ActivityIndicator color="#C4956A" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={entries}
            keyExtractor={(e) => e._id}
            renderItem={renderEntry}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No entries yet. After a Rant Mode session, your reflection will appear here. 🐾
              </Text>
            }
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: "800", color: "#374151" },
  list: { paddingHorizontal: 24, paddingBottom: 40 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    gap: 6,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#374151", flex: 1 },
  deleteIcon: { fontSize: 16 },
  moodBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F5D77E44",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  moodText: { fontSize: 12, fontWeight: "600", color: "#92400E", textTransform: "capitalize" },
  summary: { fontSize: 14, color: "#6B7280", lineHeight: 20 },
  date: { fontSize: 12, color: "#9CA3AF" },
  empty: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 60,
    paddingHorizontal: 32,
    lineHeight: 22,
  },
});
