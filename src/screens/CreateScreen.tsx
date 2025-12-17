import React, { useState, useEffect } from "react";
import { View, Text, Dimensions, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Video, Upload, Sparkles, Feather } from "lucide-react-native";
import { useNavigation, CommonActions } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { LiquidGlassTheme } from "../theme/liquidGlass";
import { usePreferencesStore } from "../state/preferences";
import TeleprompterScreen from "./TeleprompterScreen";

export default function CreateScreen() {
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get("window");
  const navigation = useNavigation();
  const [showTeleprompter, setShowTeleprompter] = useState(false);

  // Get theme first (needed for tab bar styling)
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Manage tab bar visibility when showing teleprompter
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: showTeleprompter ? { display: 'none' } : undefined,
    });
  }, [showTeleprompter, navigation]);

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const textTertiary = isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;
  const headerBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";

  const actionButtons = [
    {
      id: "record-no-script",
      title: "Record No Script",
      description: "Quick video recording",
      icon: Video,
      gradient: ["#007AFF", "#0051D5"] as const,
      onPress: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setShowTeleprompter(true);
      },
    },
    {
      id: "import-video",
      title: "Import Video",
      description: "Upload from library",
      icon: Upload,
      gradient: ["#007AFF", "#0051D5"] as const,
      onPress: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.dispatch(
          CommonActions.navigate({
            name: "ProjectsTab",
            params: {
              screen: "ImportVideo",
            },
          })
        );
      },
    },
    {
      id: "ai-magic-writer",
      title: "AI Magic Writer",
      description: "Generate script with AI",
      icon: Sparkles,
      gradient: ["#AF52DE", "#5E5CE6"] as const,
      onPress: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.dispatch(
          CommonActions.navigate({
            name: "ProjectsTab",
            params: {
              screen: "NewScript",
              params: {
                openAIWriter: true,
              },
            },
          })
        );
      },
    },
    {
      id: "new-script",
      title: "New Script",
      description: "Write manually",
      icon: Feather,
      gradient: ["#007AFF", "#0051D5"] as const,
      onPress: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        navigation.dispatch(
          CommonActions.navigate({
            name: "ProjectsTab",
            params: {
              screen: "NewScript",
            },
          })
        );
      },
    },
  ];

  // If showing teleprompter, render it instead
  if (showTeleprompter) {
    // Empty script for no-script recording
    const emptyScript = {
      version: "1.0",
      language: "en",
      read_time: { estimated_seconds: 0 },
      mood: {
        label: "motivational" as const,
        palette: {
          stops: [
            { hex: "#FF7A59", pos: 0 },
            { hex: "#FFB199", pos: 1 }
          ],
          animation: "slow" as const
        }
      },
      script: []
    };

    return (
      <TeleprompterScreen
        script={emptyScript}
        onBack={() => setShowTeleprompter(false)}
        navigation={navigation}
      />
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header with Liquid Glass */}
      <BlurView
        intensity={60}
        tint={blurTint}
        style={{
          paddingTop: insets.top + 12,
          backgroundColor: headerBg,
          borderBottomWidth: 1,
          borderBottomColor: cardBorder,
        }}
      >
        <View className="px-6 pb-4">
          <View className="flex-row items-center justify-center">
            {/* Centered title */}
            <Text
              className="font-semibold"
              style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
            >
              Create
            </Text>
          </View>
        </View>
      </BlurView>

      {/* Content */}
      <View className="flex-1 px-6 justify-center" style={{ paddingBottom: 120 }}>
        {/* Action Buttons */}
        <View style={{ gap: 16 }}>
          {actionButtons.map((action) => {
            const Icon = action.icon;
            return (
              <TouchableOpacity
                key={action.id}
                activeOpacity={0.7}
                onPress={action.onPress}
              >
                <LinearGradient
                  colors={[
                    isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.03)",
                    isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.02)",
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: cardBorder,
                    overflow: "hidden",
                  }}
                >
                  <View className="flex-row items-center p-4" style={{ gap: 16 }}>
                    <LinearGradient
                      colors={action.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={28} color="#FFFFFF" strokeWidth={2} />
                    </LinearGradient>
                    <View className="flex-1">
                      <Text
                        className="font-semibold mb-1"
                        style={{
                          fontSize: LiquidGlassTheme.typography.sizes.lg,
                          color: textPrimary,
                        }}
                      >
                        {action.title}
                      </Text>
                      <Text
                        style={{
                          fontSize: LiquidGlassTheme.typography.sizes.sm,
                          color: textSecondary,
                        }}
                      >
                        {action.description}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}
