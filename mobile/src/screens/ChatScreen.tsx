import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import BuddyAvatar from "../components/BuddyAvatar";
import { useBuddyStore } from "../store/buddyStore";
import { useChatStore, ChatMessage } from "../store/chatStore";
import { chatApi } from "../api/endpoints";
import { RootStackParamList } from "../navigation/AppNavigator";
import { Audio } from "expo-av";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ChatScreen() {
  const navigation = useNavigation<Nav>();
  const { buddyState, setBuddyState, setFromEmotion } = useBuddyStore();
  const { messages, addMessage, setLoading, isLoading } = useChatStore();
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState<any | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const flatRef = useRef<FlatList>(null);

  useEffect(() => {
    setBuddyState("idle");
  }, []);

  async function sendMessage() {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    addMessage(userMsg);
    setBuddyState("thinking");
    setLoading(true);

    try {
      const res = await chatApi.sendMessage(text);
      const { reply, emotion, buddyState: bs, isCrisis } = res.data;

      if (isCrisis) {
        navigation.navigate("Crisis");
        setFromEmotion("crisis", true);
      } else {
        setFromEmotion(emotion);
      }

      addMessage({
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: reply,
        emotion,
        buddyState: bs,
        isCrisis,
        createdAt: new Date().toISOString(),
      });
    } catch {
      addMessage({
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Oops, I had trouble connecting. Try again in a moment?",
        createdAt: new Date().toISOString(),
      });
      setBuddyState("idle");
    } finally {
      setLoading(false);
    }
  }

  async function startRecording() {
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Microphone", "Voice recording is not available in Expo Go. Use a development build, or type your message instead.");
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setIsRecording(true);
      setBuddyState("listening");
    } catch {
      Alert.alert("Microphone", "Could not start recording. Check permissions.");
    }
  }

  async function stopRecording() {
    if (!recording) return;
    setIsRecording(false);
    setBuddyState("thinking");
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    if (!uri) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", { uri, name: "voice.m4a", type: "audio/m4a" } as any);
      const res = await chatApi.sendVoice(formData);
      const { transcript, reply, emotion, buddyState: bs, isCrisis } = res.data;

      if (transcript) {
        addMessage({ id: Date.now().toString(), role: "user", content: transcript, createdAt: new Date().toISOString() });
      }
      if (isCrisis) {
        navigation.navigate("Crisis");
        setFromEmotion("crisis", true);
      } else {
        setFromEmotion(emotion);
      }
      addMessage({ id: (Date.now() + 1).toString(), role: "assistant", content: reply, emotion, buddyState: bs, createdAt: new Date().toISOString() });
    } catch {
      Alert.alert("Voice", "Could not process your voice. Try typing instead.");
      setBuddyState("idle");
    } finally {
      setLoading(false);
    }
  }

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.buddyBubble]}>
      <Text style={[styles.bubbleText, item.role === "user" ? styles.userText : styles.buddyText]}>
        {item.content}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Dog Avatar */}
      <View style={styles.avatarRow}>
        <BuddyAvatar state={buddyState} size={120} />
        {isLoading && <ActivityIndicator color="#C4956A" style={{ marginLeft: 8 }} />}
      </View>

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => flatRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Hey! I'm Buddy 🐾 Tell me how you're doing!</Text>
        }
      />

      {/* Input */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Talk to Buddy..."
            placeholderTextColor="#9CA3AF"
            value={input}
            onChangeText={(t) => {
              setInput(t);
              if (t.length > 0) setBuddyState("listening");
            }}
            multiline
            maxLength={2000}
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity
            style={[styles.voiceBtn, isRecording && styles.voiceBtnActive]}
            onPress={isRecording ? stopRecording : startRecording}
            activeOpacity={0.8}
          >
            <Text style={styles.voiceIcon}>{isRecording ? "⏹" : "🎤"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} activeOpacity={0.8}>
            <Text style={styles.sendIcon}>🐾</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  avatarRow: {
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: "#FFF8F0",
    flexDirection: "row",
    justifyContent: "center",
  },
  messageList: { paddingHorizontal: 16, paddingBottom: 8, flexGrow: 1 },
  bubble: {
    maxWidth: "80%",
    padding: 14,
    borderRadius: 20,
    marginVertical: 4,
  },
  userBubble: {
    backgroundColor: "#C4956A",
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  buddyBubble: {
    backgroundColor: "#FFF",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  userText: { color: "#FFF" },
  buddyText: { color: "#374151" },
  emptyText: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 15,
    marginTop: 60,
    paddingHorizontal: 32,
    lineHeight: 24,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: "#374151",
    maxHeight: 120,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  voiceBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#B8D4E8",
    alignItems: "center",
    justifyContent: "center",
  },
  voiceBtnActive: { backgroundColor: "#F87171" },
  voiceIcon: { fontSize: 20 },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#C4956A",
    alignItems: "center",
    justifyContent: "center",
  },
  sendIcon: { fontSize: 20 },
});
