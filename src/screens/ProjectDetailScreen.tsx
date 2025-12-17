import React, { useState, useEffect, useRef } from "react";
import { View, Text, Pressable, TextInput, ScrollView, Keyboard, TouchableWithoutFeedback, Modal, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, RotateCcw, RotateCw, Clock, MoreVertical, Video, Sparkles } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import TeleprompterScreen from "./TeleprompterScreen";
import AIWriterBottomSheet from "../components/AIWriterBottomSheet";

interface ProjectDetailScreenProps {
  route: any;
  navigation: any;
}

interface HistoryState {
  scriptText: string;
  timestamp: number;
}

export default function ProjectDetailScreen({ route, navigation }: ProjectDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const { projectId } = route.params || {};

  const scripts = useLibraryStore((s) => s.scripts);
  const project = projectId ? scripts[projectId] : null;

  const originalText = project?.script.script.map((line) => line.text).join("\n\n") || "";

  const [scriptText, setScriptText] = useState(originalText);
  const [timer, setTimer] = useState("00:34");
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [showAIWriter, setShowAIWriter] = useState(false);

  // Track if there are unsaved changes
  const hasUnsavedChanges = scriptText !== originalText;

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Tab bar visibility is now managed centrally in App.tsx screenListeners
  // The tab bar will be hidden automatically when ProjectDetail screen is focused

  // Dynamic theme colors
  const bgColor = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#64748B" : "#6B7280";
  const borderColor = isDark ? "#334155" : "#E5E7EB";
  const placeholderColor = isDark ? "#64748B" : "#9CA3AF";
  const cardBg = isDark ? "rgba(0, 0, 0, 0.85)" : "rgba(249, 250, 251, 0.85)";
  const buttonDisabledColor = isDark ? "#4B5563" : "#9CA3AF";

  // Undo/Redo state
  const [history, setHistory] = useState<HistoryState[]>([
    { scriptText: scriptText, timestamp: Date.now() }
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const lastChangeTimeRef = useRef<number>(Date.now());
  const isUndoRedoRef = useRef(false);

  // Save to history after 500ms of no typing
  useEffect(() => {
    if (isUndoRedoRef.current) {
      isUndoRedoRef.current = false;
      return;
    }

    const timeSinceLastChange = Date.now() - lastChangeTimeRef.current;

    if (timeSinceLastChange < 500) {
      const timeout = setTimeout(() => {
        // Check if current text is different from last history state
        const currentHistoryText = history[historyIndex]?.scriptText;
        if (scriptText !== currentHistoryText) {
          // Remove any future history if we're not at the end
          const newHistory = history.slice(0, historyIndex + 1);
          // Add new state
          newHistory.push({ scriptText, timestamp: Date.now() });
          // Limit history to 50 states
          if (newHistory.length > 50) {
            newHistory.shift();
          } else {
            setHistoryIndex(historyIndex + 1);
          }
          setHistory(newHistory);
        }
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [scriptText]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      isUndoRedoRef.current = true;
      setScriptText(history[newIndex].scriptText);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      isUndoRedoRef.current = true;
      setScriptText(history[newIndex].scriptText);
    }
  };

  const handleScriptTextChange = (text: string) => {
    lastChangeTimeRef.current = Date.now();
    setScriptText(text);
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Handle back button press with unsaved changes check
  const handleBackPress = () => {
    if (hasUnsavedChanges) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Alert.alert(
        "Save Changes?",
        "You have unsaved changes. Do you want to save them?",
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
              // TODO: Save the script text to the store
              console.log("Saving script:", scriptText);
              navigation.goBack();
            },
          },
        ]
      );
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.goBack();
    }
  };

  // Hide tab bar when in teleprompter mode or AI Writer is open
  useEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      parent.setOptions({
        tabBarStyle: (showTeleprompter || showAIWriter)
          ? { display: 'none' }
          : {
              backgroundColor: isDark ? "#000000" : "#FFFFFF",
            }
      });
    }

    // Cleanup: show tab bar when component unmounts
    return () => {
      if (parent) {
        parent.setOptions({
          tabBarStyle: {
            backgroundColor: isDark ? "#000000" : "#FFFFFF",
          }
        });
      }
    };
  }, [showTeleprompter, showAIWriter, navigation, isDark]);

  if (!project) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: bgColor }}>
        <Text style={{ color: textPrimary }}>Project not found</Text>
      </View>
    );
  }

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleRecordVideo = () => {
    setShowTeleprompter(true);
  };

  if (showTeleprompter && project) {
    return (
      <TeleprompterScreen
        script={project.script}
        scriptId={projectId}
        onBack={() => setShowTeleprompter(false)}
        navigation={navigation}
      />
    );
  }

  return (
    <>
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <View className="flex-1" style={{ backgroundColor: bgColor }}>
          {/* Header */}
          <View
            className="border-b"
            style={{
              paddingTop: insets.top + 12,
              paddingBottom: 12,
              borderBottomColor: borderColor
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
                <Pressable
                  className="flex-row items-center gap-2"
                  onPress={handleUndo}
                  disabled={!canUndo}
                >
                  <RotateCcw size={20} color={canUndo ? "#007AFF" : buttonDisabledColor} />
                  <Text className={canUndo ? "text-base" : "text-base"} style={{ color: canUndo ? "#007AFF" : buttonDisabledColor }}>
                    Undo
                  </Text>
                </Pressable>

                <Pressable
                  className="flex-row items-center gap-2"
                  onPress={handleRedo}
                  disabled={!canRedo}
                >
                  <RotateCw size={20} color={canRedo ? "#007AFF" : buttonDisabledColor} />
                  <Text className={canRedo ? "text-base" : "text-base"} style={{ color: canRedo ? "#007AFF" : buttonDisabledColor }}>
                    Redo
                  </Text>
                </Pressable>

                <View className="flex-row items-center gap-2">
                  <Clock size={20} color={textPrimary} />
                  <Text className="text-base font-medium" style={{ color: textPrimary }}>{timer}</Text>
                </View>
              </View>

              {/* Right - More Menu */}
              <Pressable onPress={() => console.log("More menu pressed")}>
                <MoreVertical size={24} color={textPrimary} />
              </Pressable>
            </View>
          </View>

          {/* Saved Indicator */}
          <View className="items-end px-4 py-2">
            <View className="flex-row items-center gap-2">
              <View className="w-2 h-2 rounded-full" style={{ backgroundColor: "#007AFF" }} />
              <Text className="text-sm" style={{ color: "#007AFF" }}>Saved</Text>
            </View>
          </View>

          {/* Title */}
          <View className="px-6 mb-4">
            <Text className="text-3xl font-bold" style={{ color: textPrimary }}>
              {project.title}
            </Text>
          </View>

          {/* Script Text Editor - with bottom padding for overlay */}
          <ScrollView
            className="flex-1 px-6"
            contentContainerStyle={{ paddingBottom: 250 }}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            <TextInput
              value={scriptText}
              onChangeText={handleScriptTextChange}
              multiline
              placeholder="Start writing your script..."
              placeholderTextColor={placeholderColor}
              style={{ color: textPrimary, fontSize: 18, lineHeight: 28, minHeight: 400 }}
              scrollEnabled={false}
            />
          </ScrollView>

          {/* Bottom Action Bar - Floating Buttons with Black Rounded Background */}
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
              pointerEvents="auto"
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
                  <Text className="text-xs" style={{ color: textPrimary }}>AI Writer</Text>
                </Pressable>

                {/* Record Video - Center Large Button */}
                <Pressable
                  className="items-center"
                  onPress={() => {
                    console.log("[ProjectDetail] Record button pressed");
                    handleRecordVideo();
                  }}
                >
                  <View
                    className="rounded-full items-center justify-center"
                    style={{
                      width: 64,
                      height: 64,
                      backgroundColor: "#EF4444",
                      shadowColor: "#EF4444",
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
                  <Text className="text-xs" style={{ color: textPrimary }}>AI Video</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>

      {/* AI Writer Bottom Sheet */}
      <AIWriterBottomSheet
        isOpen={showAIWriter}
        onClose={() => setShowAIWriter(false)}
        onGenerate={(params) => {
          // Navigate to AI Script Loading screen
          navigation.navigate("AIScriptLoading", {
            projectId: projectId,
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
    </>
  );
}
