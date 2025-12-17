import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { usePreferencesStore } from "../state/preferences";

interface AIWriterSelectionScreenProps {
  route: any;
  navigation: any;
}

const AI_WRITER_OPTIONS = [
  {
    id: "pitch-business",
    title: "Pitch My Business\nor Personal Profile",
    emoji: "💼",
    gradientColors: ["#1a1a2e", "#16213e", "#0f3460"] as const,
    description: "Create a compelling pitch for your business or personal brand",
  },
  {
    id: "video-sales-letter",
    title: "Video Sales Letter",
    emoji: "✉️",
    gradientColors: ["#1a1a2e", "#16213e", "#1e3a5f"] as const,
    description: "Generate a persuasive video sales letter",
  },
  {
    id: "script-with-tips",
    title: "Script with Tips",
    emoji: "💡",
    gradientColors: ["#1a2a1e", "#2d4a1e", "#3a5a1e"] as const,
    description: "Create an informative script with helpful tips",
  },
  {
    id: "news-to-share",
    title: "News to Share",
    emoji: "🔥",
    gradientColors: ["#2a1a1e", "#4a1e1e", "#5a2e1e"] as const,
    description: "Share breaking news or important updates",
  },
];

export default function AIWriterSelectionScreen({ navigation }: AIWriterSelectionScreenProps) {
  const insets = useSafeAreaInsets();

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Theme-aware colors
  const bgColor = isDark ? "#000000" : "#F2F2F7";
  const headerBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const borderColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";

  const handleSelectOption = (optionId: string) => {
    console.log(`[AIWriterSelection] Selected: ${optionId}`);
    // Navigate to voice input screen
    navigation.navigate("AIVoiceInput", {
      scriptType: optionId,
    });
  };

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header */}
      <View
        className="border-b"
        style={{
          paddingTop: insets.top + 12,
          paddingBottom: 12,
          backgroundColor: headerBg,
          borderBottomColor: borderColor,
        }}
      >
        <View className="flex-row items-center justify-between px-4">
          {/* Back Button & Title */}
          <View className="flex-1 flex-row items-center">
            <Pressable onPress={() => navigation.goBack()} className="mr-3">
              <ChevronLeft size={28} color={textPrimary} />
            </Pressable>
            <Text className="text-xl font-semibold" style={{ color: textPrimary }}>
              AI Script Generator
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 32,
          paddingBottom: insets.bottom + 32,
        }}
      >
        {AI_WRITER_OPTIONS.map((option, index) => (
          <Pressable
            key={option.id}
            onPress={() => handleSelectOption(option.id)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              marginBottom: index < AI_WRITER_OPTIONS.length - 1 ? 24 : 0,
            })}
          >
            <LinearGradient
              colors={option.gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 20,
                overflow: "hidden",
                minHeight: 140,
              }}
            >
              <View className="flex-row items-center justify-between p-6">
                {/* Left Side - Text */}
                <View className="flex-1 justify-center pr-4">
                  <Text
                    className="text-white text-2xl font-bold"
                    style={{ lineHeight: 32 }}
                  >
                    {option.title}
                  </Text>
                </View>

                {/* Right Side - Emoji */}
                <View
                  className="items-center justify-center"
                  style={{
                    width: 80,
                    height: 80,
                  }}
                >
                  <Text style={{ fontSize: 56 }}>{option.emoji}</Text>
                </View>
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
