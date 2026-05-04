import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../store/authStore";

// Screens
import OnboardingScreen from "../screens/OnboardingScreen";
import HomeScreen from "../screens/HomeScreen";
import ChatScreen from "../screens/ChatScreen";
import RantModeScreen from "../screens/RantModeScreen";
import DailyCheckinScreen from "../screens/DailyCheckinScreen";
import CalmCornerScreen from "../screens/CalmCornerScreen";
import MoodDashboardScreen from "../screens/MoodDashboardScreen";
import JournalScreen from "../screens/JournalScreen";
import JournalDetailScreen from "../screens/JournalDetailScreen";
import CrisisScreen from "../screens/CrisisScreen";

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  Crisis: undefined;
  RantMode: undefined;
  JournalDetail: { entryId: string };
};

export type TabParamList = {
  Home: undefined;
  Chat: undefined;
  Checkin: undefined;
  Dashboard: undefined;
  Journal: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#C4956A",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#FFF8F0",
          borderTopColor: "#F5D77E",
          borderTopWidth: 1,
          paddingBottom: 5,
          height: 60,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home-outline",
            Chat: "chatbubble-ellipses-outline",
            Checkin: "paw-outline",
            Dashboard: "bar-chart-outline",
            Journal: "book-outline",
          };
          return <Ionicons name={icons[route.name] || "ellipse-outline"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: "Home" }} />
      <Tab.Screen name="Chat" component={ChatScreen} options={{ tabBarLabel: "Chat" }} />
      <Tab.Screen name="Checkin" component={DailyCheckinScreen} options={{ tabBarLabel: "Check In" }} />
      <Tab.Screen name="Dashboard" component={MoodDashboardScreen} options={{ tabBarLabel: "Mood" }} />
      <Tab.Screen name="Journal" component={JournalScreen} options={{ tabBarLabel: "Journal" }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { token, hydrated } = useAuthStore();
  if (!hydrated) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!token ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="RantMode" component={RantModeScreen} />
          <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
          <Stack.Screen
            name="Crisis"
            component={CrisisScreen}
            options={{ gestureEnabled: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
