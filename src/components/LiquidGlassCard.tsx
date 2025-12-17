import React from "react";
import { View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";

interface LiquidGlassCardProps {
  children: React.ReactNode;
  intensity?: number;
  tint?: "light" | "dark" | "default";
  style?: ViewStyle;
  className?: string;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  intensity = 40,
  tint = "dark",
  style,
  className = "",
}) => {
  return (
    <View
      className={`rounded-3xl overflow-hidden border border-white/10 ${className}`}
      style={[
        {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 8,
        },
        style,
      ]}
    >
      <BlurView intensity={intensity} tint={tint} className="w-full h-full">
        {children}
      </BlurView>
    </View>
  );
};
