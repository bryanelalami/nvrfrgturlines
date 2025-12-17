import React from "react";
import { Pressable, Text, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

interface LiquidGlassButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  style?: ViewStyle;
  className?: string;
  disabled?: boolean;
}

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  onPress,
  children,
  variant = "primary",
  size = "md",
  style,
  className = "",
  disabled = false,
}) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const sizeClasses = {
    sm: "px-4 py-2",
    md: "px-6 py-3",
    lg: "px-8 py-4",
  };

  const variantStyles = {
    primary: "bg-blue-500/30 border-blue-400/40",
    secondary: "bg-white/10 border-white/20",
    ghost: "bg-transparent border-transparent",
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      className={`rounded-2xl overflow-hidden border ${variantStyles[variant]} ${sizeClasses[size]} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      style={[
        {
          shadowColor: variant === "primary" ? "#3B82F6" : "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: variant === "primary" ? 0.3 : 0.2,
          shadowRadius: 8,
          elevation: 4,
        },
        style,
      ]}
    >
      {({ pressed }) => (
        <BlurView
          intensity={pressed ? 60 : 40}
          tint="dark"
          className="w-full h-full items-center justify-center"
          style={{ opacity: pressed ? 0.8 : 1 }}
        >
          {typeof children === "string" ? (
            <Text className="text-white font-semibold text-base">{children}</Text>
          ) : (
            children
          )}
        </BlurView>
      )}
    </Pressable>
  );
};
