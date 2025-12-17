import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { InputObject } from "../services/lyricCueProcessor";
import * as Network from "expo-network";
import { ActivityIndicator } from "react-native";
import { generateTeleprompterText } from "../api/generate-teleprompter";
import { usePreferencesStore } from "../state/preferences";

interface InputScreenProps {
  onGenerate: (input: InputObject) => void;
}

export default function InputScreen({ onGenerate }: InputScreenProps) {
  const insets = useSafeAreaInsets();
  const [rawText, setRawText] = useState("");
  const [tone, setTone] = useState<InputObject["tone"]>("professional");
  const [readingSpeed, setReadingSpeed] = useState(140);
  const [idea, setIdea] = useState("");
  const [targetDuration, setTargetDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [insertPauses, setInsertPauses] = useState(true);
  const [insertEmphasis, setInsertEmphasis] = useState(true);

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Dynamic color variables
  const bgColor = isDark ? "#000000" : "#F9FAFB";
  const textColor = isDark ? "#FFFFFF" : "#111827";
  const textSecondaryColor = isDark ? "#9CA3AF" : "#6B7280";
  const inputBgColor = isDark ? "#1F2937" : "#FFFFFF";
  const inputBorderColor = isDark ? "#374151" : "#D1D5DB";
  const placeholderColor = isDark ? "#6B7280" : "#9CA3AF";
  const toneSelectedBg = isDark ? "#3B82F6" : "#2563EB";
  const toneUnselectedBg = isDark ? "#1F2937" : "#F3F4F6";
  const toneUnselectedBorder = isDark ? "#374151" : "#E5E7EB";
  const toneSelectedText = "#FFFFFF";
  const toneUnselectedText = isDark ? "#D1D5DB" : "#4B5563";
  const toneIconUnselected = isDark ? "#9CA3AF" : "#6B7280";
  const featureCardBg = isDark ? "#1F2937" : "#FFFFFF";
  const featureCardBorder = isDark ? "#374151" : "#E5E7EB";
  const toggleOnBg = isDark ? "#3B82F6" : "#2563EB";
  const toggleOffBg = isDark ? "#4B5563" : "#D1D5DB";
  const footerBg = isDark ? "#111827" : "#F9FAFB";
  const footerBorder = isDark ? "#1F2937" : "#E5E7EB";
  const buttonPrimaryBg = isDark ? "#2563EB" : "#3B82F6";
  const buttonSecondaryBg = isDark ? "#374151" : "#E5E7EB";
  const buttonDisabledBg = isDark ? "#1F2937" : "#F3F4F6";
  const buttonDisabledText = isDark ? "#6B7280" : "#9CA3AF";
  const errorBg = isDark ? "#7F1D1D" : "#FEE2E2";
  const errorBorder = isDark ? "#991B1B" : "#FCA5A5";
  const errorText = isDark ? "#FCA5A5" : "#991B1B";

  const toneOptions: Array<{ value: InputObject["tone"]; label: string; icon: string }> = [
    { value: "professional", label: "Professional", icon: "briefcase-outline" },
    { value: "friendly", label: "Friendly", icon: "happy-outline" },
    { value: "persuasive", label: "Persuasive", icon: "megaphone-outline" },
    { value: "confident", label: "Confident", icon: "shield-checkmark-outline" },
    { value: "inspiring", label: "Inspiring", icon: "rocket-outline" },
  ];

  const speedOptions = [
    { value: 120, label: "Slow" },
    { value: 140, label: "Normal" },
    { value: 160, label: "Fast" },
    { value: 180, label: "Very Fast" },
  ];

  const handleGenerate = () => {
    if (!rawText.trim()) return;
    
    Keyboard.dismiss();
    
    const input: InputObject = {
      raw_text: rawText.trim(),
      language: "en",
      tone,
      target_duration_seconds: 0,
      reading_speed_wpm: readingSpeed,
      features: {
        insert_pauses: insertPauses,
        insert_emphasis: insertEmphasis,
      },
    };
    
    onGenerate(input);
  };

  const estimatedDuration = Math.round((rawText.trim().split(/\s+/).length / readingSpeed) * 60);

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: bgColor }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ paddingTop: insets.top + 20 }} className="px-6">
          {/* Header */}
          <View className="mb-8">
            <Text className="text-3xl font-bold mb-2" style={{ color: textColor }}>LyricCue</Text>
            <Text style={{ color: textSecondaryColor }}>Transform your text into a teleprompter script</Text>
          </View>

          {/* Idea Input for AI */}
          <View className="mb-6">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Idea</Text>
            <TextInput
              className="rounded-xl p-4"
              style={{
                backgroundColor: inputBgColor,
                borderWidth: 1,
                borderColor: inputBorderColor,
                color: textColor,
                fontSize: 16
              }}
              placeholder="e.g., Pitch our app to teachers"
              placeholderTextColor={placeholderColor}
              value={idea}
              onChangeText={setIdea}
            />
            <Text className="text-xs mt-2" style={{ color: textSecondaryColor }}>Tip: add audience and goal for better results</Text>
          </View>

          {/* Text Input (optional manual) */}
          <View className="mb-6">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Your Text (optional)</Text>
            <TextInput
              className="rounded-xl p-4 min-h-32"
              style={{
                backgroundColor: inputBgColor,
                borderWidth: 1,
                borderColor: inputBorderColor,
                color: textColor,
                fontSize: 16,
                lineHeight: 24
              }}
              placeholder="Or paste your own script..."
              placeholderTextColor={placeholderColor}
              multiline
              textAlignVertical="top"
              value={rawText}
              onChangeText={setRawText}
            />
            {rawText.trim() && (
              <Text className="text-sm mt-2" style={{ color: textSecondaryColor }}>~{estimatedDuration} seconds • {rawText.trim().split(/\s+/).length} words</Text>
            )}
          </View>

          {/* Tone Selection */}
          <View className="mb-6">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Tone</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row space-x-3">
                {toneOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    className="px-4 py-3 rounded-xl flex-row items-center space-x-2"
                    style={{
                      backgroundColor: tone === option.value ? toneSelectedBg : toneUnselectedBg,
                      borderWidth: 2,
                      borderColor: tone === option.value ? toneSelectedBg : toneUnselectedBorder,
                    }}
                    onPress={() => setTone(option.value)}
                  >
                    <Ionicons
                      name={option.icon as any}
                      size={20}
                      color={tone === option.value ? toneSelectedText : toneIconUnselected}
                    />
                    <Text
                      className="font-medium"
                      style={{
                        color: tone === option.value ? toneSelectedText : toneUnselectedText
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Reading Speed */}
          <View className="mb-6">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Reading Speed</Text>
            <View className="flex-row space-x-3">
              {speedOptions.map((option) => (
                <Pressable
                  key={option.value}
                  className="flex-1 py-3 rounded-xl"
                  style={{
                    backgroundColor: readingSpeed === option.value ? toneSelectedBg : toneUnselectedBg,
                    borderWidth: 2,
                    borderColor: readingSpeed === option.value ? toneSelectedBg : toneUnselectedBorder,
                  }}
                  onPress={() => setReadingSpeed(option.value)}
                >
                  <Text
                    className="text-center font-medium"
                    style={{
                      color: readingSpeed === option.value ? toneSelectedText : toneUnselectedText
                    }}
                  >
                    {option.label}
                  </Text>
                  <Text
                    className="text-center text-sm"
                    style={{
                      color: readingSpeed === option.value ? toneSelectedText : textSecondaryColor
                    }}
                  >
                    {option.value} WPM
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Target Length */}
          <View className="mb-8">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Length</Text>
            <View className="flex-row space-x-3">
              {[30, 60, 90, 120].map((sec) => (
                <Pressable
                  key={sec}
                  className="flex-1 py-3 rounded-xl"
                  style={{
                    backgroundColor: targetDuration === sec ? toneSelectedBg : toneUnselectedBg,
                    borderWidth: 2,
                    borderColor: targetDuration === sec ? toneSelectedBg : toneUnselectedBorder,
                  }}
                  onPress={() => setTargetDuration(sec)}
                >
                  <Text
                    className="text-center font-medium"
                    style={{
                      color: targetDuration === sec ? toneSelectedText : toneUnselectedText
                    }}
                  >
                    {sec}s
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Features */}
          <View className="mb-8">
            <Text className="text-lg font-semibold mb-3" style={{ color: textColor }}>Features</Text>

            <Pressable
              className="flex-row items-center justify-between rounded-xl p-4 mb-3"
              style={{
                backgroundColor: featureCardBg,
                borderWidth: 1,
                borderColor: featureCardBorder,
              }}
              onPress={() => setInsertPauses(!insertPauses)}
            >
              <View className="flex-row items-center space-x-3">
                <Ionicons name="pause-circle-outline" size={24} color={textSecondaryColor} />
                <View>
                  <Text className="font-medium" style={{ color: textColor }}>Insert Pauses</Text>
                  <Text className="text-sm" style={{ color: textSecondaryColor }}>Add natural breathing points</Text>
                </View>
              </View>
              <View
                className="w-12 h-6 rounded-full"
                style={{
                  backgroundColor: insertPauses ? toggleOnBg : toggleOffBg
                }}
              >
                <View
                  className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-all ${
                    insertPauses ? "ml-6" : "ml-0.5"
                  }`}
                />
              </View>
            </Pressable>

            <Pressable
              className="flex-row items-center justify-between rounded-xl p-4"
              style={{
                backgroundColor: featureCardBg,
                borderWidth: 1,
                borderColor: featureCardBorder,
              }}
              onPress={() => setInsertEmphasis(!insertEmphasis)}
            >
              <View className="flex-row items-center space-x-3">
                <Ionicons name="text-outline" size={24} color={textSecondaryColor} />
                <View>
                  <Text className="font-medium" style={{ color: textColor }}>Add Emphasis</Text>
                  <Text className="text-sm" style={{ color: textSecondaryColor }}>Highlight important words</Text>
                </View>
              </View>
              <View
                className="w-12 h-6 rounded-full"
                style={{
                  backgroundColor: insertEmphasis ? toggleOnBg : toggleOffBg
                }}
              >
                <View
                  className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-all ${
                    insertEmphasis ? "ml-6" : "ml-0.5"
                  }`}
                />
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View
        className="absolute bottom-0 left-0 right-0"
        style={{
          backgroundColor: footerBg,
          borderTopWidth: 1,
          borderTopColor: footerBorder,
          paddingBottom: insets.bottom + 20,
          paddingTop: 20
        }}
      >
        <View className="px-6 space-y-3">
          {/* AI Generate */}
          <Pressable
            className="py-4 rounded-xl flex-row items-center justify-center space-x-2"
            style={{
              backgroundColor: idea.trim() && !loading ? buttonPrimaryBg : buttonDisabledBg
            }}
            onPress={async () => {
              if (!idea.trim() || loading) return;
              setErrorMsg(null);
              setLoading(true);
              try {
                const state = await Network.getNetworkStateAsync();
                if (!state.isConnected) {
                  setErrorMsg("You are offline. Connect to the internet to generate.");
                  setLoading(false);
                  return;
                }
                const text = await generateTeleprompterText({
                  idea: idea.trim(),
                  tone,
                  language: "en",
                  targetDurationSec: targetDuration,
                  readingSpeedWpm: readingSpeed,
                });
                setRawText(text);
                // Immediately format and continue
                const input: InputObject = {
                  raw_text: text,
                  language: "en",
                  tone,
                  target_duration_seconds: targetDuration,
                  reading_speed_wpm: readingSpeed,
                  features: { insert_pauses: insertPauses, insert_emphasis: insertEmphasis },
                };
                onGenerate(input);
              } catch (e) {
                setErrorMsg("Generation failed. Please try again.");
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Ionicons name="sparkles" size={22} color={idea.trim() ? "white" : buttonDisabledText} />
            )}
            <Text
              className="text-lg font-semibold"
              style={{ color: idea.trim() ? "white" : buttonDisabledText }}
            >
              Generate with AI
            </Text>
          </Pressable>

          {/* Manual format */}
          <Pressable
            className="py-3 rounded-xl flex-row items-center justify-center space-x-2"
            style={{
              backgroundColor: rawText.trim() && !loading ? buttonSecondaryBg : buttonDisabledBg
            }}
            onPress={handleGenerate}
            disabled={!rawText.trim() || loading}
          >
            <Ionicons
              name="play-circle"
              size={22}
              color={rawText.trim() && !loading ? (isDark ? "white" : "#374151") : buttonDisabledText}
            />
            <Text
              className="text-base font-semibold"
              style={{
                color: rawText.trim() && !loading ? (isDark ? "white" : "#374151") : buttonDisabledText
              }}
            >
              Use typed text
            </Text>
          </Pressable>

          {errorMsg && (
            <View
              className="rounded-xl p-3"
              style={{
                backgroundColor: errorBg,
                borderWidth: 1,
                borderColor: errorBorder
              }}
            >
              <Text className="text-sm" style={{ color: errorText }}>{errorMsg}</Text>
            </View>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}