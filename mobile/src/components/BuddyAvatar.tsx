import React from "react";
import { View } from "react-native";
import LottieView from "lottie-react-native";
import { BuddyState } from "../store/buddyStore";

type Props = {
  state: BuddyState;
  size?: number;
};

const animations: Record<BuddyState, any> = {
  idle: require("../assets/animations/dog-idle.json"),
  listening: require("../assets/animations/dog-listening.json"),
  thinking: require("../assets/animations/dog-thinking.json"),
  happy: require("../assets/animations/dog-happy.json"),
  sad_comfort: require("../assets/animations/dog-sad-comfort.json"),
  stressed_calm: require("../assets/animations/dog-stressed-calm.json"),
  angry_calm: require("../assets/animations/dog-angry-calm.json"),
  celebrate: require("../assets/animations/dog-celebrate.json"),
  sleep: require("../assets/animations/dog-sleep.json"),
  crisis_alert: require("../assets/animations/dog-crisis-alert.json"),
};

export default function BuddyAvatar({ state, size = 240 }: Props) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <LottieView
        source={animations[state]}
        autoPlay
        loop
        style={{ width: size, height: size }}
      />
    </View>
  );
}
