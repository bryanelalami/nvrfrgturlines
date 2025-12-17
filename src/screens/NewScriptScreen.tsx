import React, { useState, useEffect } from "react";
import { View, Text, Pressable, TextInput, ScrollView, Keyboard, TouchableWithoutFeedback, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, RotateCcw, RotateCw, Clock, MoreVertical, Video, Sparkles } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { LyricCueProcessor } from "../services/lyricCueProcessor";
import TeleprompterScreen from "./TeleprompterScreen";
import AIWriterBottomSheet from "../components/AIWriterBottomSheet";

interface NewScriptScreenProps {
  route?: any;
  navigation: any;
}

export default function NewScriptScreen({ route, navigation }: NewScriptScreenProps) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState("");
  const [scriptText, setScriptText] = useState("");
  const [timer] = useState("00:00");
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [showAIWriter, setShowAIWriter] = useState(false);
  const upsertScript = useLibraryStore((s) => s.upsertScript);

  // Check if we should auto-open AI Writer
  const { openAIWriter } = route?.params || {};

  // Auto-open AI Writer if requested
  useEffect(() => {
    if (openAIWriter) {
      setShowAIWriter(true);
    }
  }, [openAIWriter]);

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Tab bar visibility is now managed centrally in App.tsx screenListeners
  // The tab bar will be hidden automatically when NewScript screen is focused

  // Dynamic theme colors
  const bgColor = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#9CA3AF" : "#6B7280";
  const borderColor = isDark ? "#334155" : "#E5E7EB";
  const placeholderColor = isDark ? "#94A3B8" : "#9CA3AF";
  const cardBg = isDark ? "#000000" : "#F9FAFB";

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleBackPress = () => {
    // Check if there's any content to save
    if (title.trim() || scriptText.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Alert.alert(
        "Save Changes?",
        "Do you want to save your script before leaving?",
        [
          {
            text: "Don't Save",
            style: "destructive",
            onPress: () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.goBack();
            },
          },
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            },
          },
          {
            text: "Save",
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              handleSave();
            },
          },
        ]
      );
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.goBack();
    }
  };

  const handleSave = () => {
    if (!scriptText.trim()) {
      // If no script text, just go back
      navigation.goBack();
      return;
    }

    // Process the script text into the proper format
    const processedScript = LyricCueProcessor.processText({
      raw_text: scriptText,
      language: "en",
      tone: "professional",
      target_duration_seconds: 60,
      reading_speed_wpm: 150,
      features: {
        insert_pauses: true,
        insert_emphasis: true,
      },
    });

    // Save to library with the title
    const scriptTitle = title.trim() || "Untitled Script";
    upsertScript(processedScript, {
      title: scriptTitle,
      readingSpeed: 150,
      tone: "professional",
    });

    navigation.goBack();
  };

  const handleRecordVideo = () => {
    // If there's no script text, can't record
    if (!scriptText.trim()) {
      return;
    }
    setShowTeleprompter(true);
  };

  // If showing teleprompter, render it instead
  if (showTeleprompter) {
    // Process the script text into the proper format
    const processedScript = LyricCueProcessor.processText({
      raw_text: scriptText,
      language: "en",
      tone: "professional",
      target_duration_seconds: 60,
      reading_speed_wpm: 150,
      features: {
        insert_pauses: true,
        insert_emphasis: true,
      },
    });

    return (
      <TeleprompterScreen
        script={processedScript}
        onBack={() => setShowTeleprompter(false)}
        navigation={navigation}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 12,
          paddingBottom: 12,
          borderBottomWidth: 1,
          borderBottomColor: borderColor,
        }}
      >
        <View className="flex-row items-center justify-between px-4">
          {/* Left - Back Button */}
          <Pressable
            onPress={handleBackPress}
            className="flex-row items-center"
          >
            <ChevronLeft size={28} color="#007AFF" />
          </Pressable>

          {/* Center - Undo/Redo/Timer */}
          <View className="flex-row items-center gap-4">
            <Pressable className="flex-row items-center gap-2">
              <RotateCcw size={20} color={textSecondary} />
              <Text style={{ color: textSecondary, fontSize: 16 }}>Undo</Text>
            </Pressable>

            <Pressable className="flex-row items-center gap-2">
              <RotateCw size={20} color={textSecondary} />
              <Text style={{ color: textSecondary, fontSize: 16 }}>Redo</Text>
            </Pressable>

            <View className="flex-row items-center gap-2">
              <Clock size={20} color={textPrimary} />
              <Text style={{ color: textPrimary, fontSize: 16, fontWeight: "500" }}>{timer}</Text>
            </View>
          </View>

          {/* Right - More Menu */}
          <Pressable onPress={() => console.log("More menu pressed")}>
            <MoreVertical size={24} color={textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Content Area */}
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <View className="flex-1">
          <ScrollView
            className="flex-1 px-6"
            contentContainerStyle={{ paddingTop: 40, paddingBottom: 280 }}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
          >
            {/* Title Input */}
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Set your project title"
              placeholderTextColor={placeholderColor}
              style={{
                color: textPrimary,
                fontSize: 32,
                lineHeight: 40,
                fontWeight: "600",
                marginBottom: 24,
              }}
            />

            {/* Script Text Input */}
            <TextInput
              value={scriptText}
              onChangeText={setScriptText}
              multiline
              placeholder="Write your script here, or paste text from another app"
              placeholderTextColor={placeholderColor}
              style={{
                color: textPrimary,
                fontSize: 16,
                lineHeight: 24,
                minHeight: 400,
              }}
            />
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>

      {/* Bottom Action Bar - Floating Buttons with Rounded Background */}
      <View
        className="absolute bottom-0 left-0 right-0 items-center"
        style={{ paddingBottom: insets.bottom + 20 }}
        pointerEvents="box-none"
      >
          <View
            className="rounded-full"
            style={{
              backgroundColor: cardBg,
              paddingHorizontal: 24,
              paddingVertical: 12,
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.5,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <View className="flex-row items-center justify-center gap-12">
              {/* AI Writer */}
              <Pressable
                className="items-center"
                style={{ width: 60 }}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowAIWriter(true);
                }}
              >
                <View className="w-10 h-10 rounded-full items-center justify-center mb-1">
                  <Sparkles size={22} color={textPrimary} />
                </View>
                <Text style={{ color: textPrimary, fontSize: 12 }}>AI Writer</Text>
              </Pressable>

              {/* Record Video - Center Large Button */}
              <Pressable className="items-center" onPress={handleRecordVideo}>
                <View
                  className="rounded-full items-center justify-center"
                  style={{
                    width: 64,
                    height: 64,
                    backgroundColor: scriptText.trim() ? "#EF4444" : "#9CA3AF",
                    shadowColor: scriptText.trim() ? "#EF4444" : "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.4,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                >
                  <Video size={30} color="#FFFFFF" />
                </View>
              </Pressable>

              {/* AI Video */}
              <Pressable
                className="items-center"
                style={{ width: 60 }}
                onPress={() => {
                  Alert.alert(
                    "Coming Soon",
                    "AI Video generation will be available soon!",
                    [{ text: "OK" }]
                  );
                }}
              >
                <View className="w-10 h-10 rounded-full items-center justify-center mb-1">
                  <Sparkles size={22} color={textPrimary} />
                </View>
                <Text style={{ color: textPrimary, fontSize: 12 }}>AI Video</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* AI Writer Bottom Sheet */}
        <AIWriterBottomSheet
          isOpen={showAIWriter}
          onClose={() => setShowAIWriter(false)}
          onGenerate={(params) => {
            // Navigate to AI Script Loading screen
            navigation.navigate("AIScriptLoading", {
              userInput: params.topic,
              duration: params.duration,
              format: params.format,
              tone: params.tone,
              sourceLanguage: params.sourceLanguage,
              scriptType: "magic",
              useLiveData: params.useLiveData,
            });
            setShowAIWriter(false);
          }}
        />
    </View>
  );
}
