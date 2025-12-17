import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, Alert, Switch } from "react-native";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { X, Clipboard as ClipboardIcon, Sparkles, Mic, Globe, Wifi } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import Slider from "@react-native-community/slider";
import { usePreferencesStore } from "../state/preferences";
import { LiquidGlassTheme } from "../theme/liquidGlass";
import * as Clipboard from "expo-clipboard";
import * as DropdownMenu from "zeego/dropdown-menu";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface AIWriterBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (params: {
    topic: string;
    duration: number;
    format: string;
    tone: string;
    sourceLanguage: string;
    useLiveData: boolean;
  }) => void;
}

const FORMATS = [
  "Speech",
  "TikTok/Reels",
  "YouTube Shorts",
  "Advertisement",
  "Sales Pitch",
];

const TONES = [
  "Professional",
  "Casual",
  "Serious",
  "Funny",
  "Informative",
  "Flirtatious",
];

const LANGUAGES = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Italian", value: "it" },
  { label: "Portuguese", value: "pt" },
  { label: "Chinese", value: "zh" },
  { label: "Japanese", value: "ja" },
  { label: "Korean", value: "ko" },
  { label: "Arabic", value: "ar" },
];

export default function AIWriterBottomSheet({
  isOpen,
  onClose,
  onGenerate,
}: AIWriterBottomSheetProps) {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";
  const insets = useSafeAreaInsets();

  // State
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState(60); // Duration in seconds (15-180)
  const [selectedFormat, setSelectedFormat] = useState("Speech");
  const [selectedTone, setSelectedTone] = useState("Professional");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [isRecording, setIsRecording] = useState(false);
  const [useLiveData, setUseLiveData] = useState(false); // Enable internet search for live data

  // Snap points - stops just below Dynamic Island/notch area
  // 85% gives proper space while respecting the top safe area
  const snapPoints = useMemo(() => ["85%"], []);

  // Theme colors
  const bgColor = isDark ? "#1C1C1E" : "#FFFFFF";
  const cardBg = isDark ? "#2C2C2E" : "#F2F2F7";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const borderColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";

  // Handle backdrop press with higher opacity to cover all background elements
  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.75}
        pressBehavior="close"
        style={{
          backgroundColor: isDark ? '#000000' : '#000000',
        }}
      />
    ),
    [isDark]
  );

  // Handle paste from clipboard
  const handlePaste = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const text = await Clipboard.getStringAsync();
      if (text) {
        setTopic(text);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Error pasting from clipboard:", error);
    }
  };

  // Handle voice recording
  const handleVoiceRecording = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRecording(!isRecording);
    // TODO: Implement voice recording functionality
    console.log("Voice recording:", !isRecording);
  };

  // Handle generate
  const handleGenerate = () => {
    if (!topic.trim()) {
      Alert.alert("Topic Required", "Please describe what you would like to talk about or use voice recording.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onGenerate({
      topic: topic.trim(),
      duration,
      format: selectedFormat,
      tone: selectedTone,
      sourceLanguage,
      useLiveData,
    });
  };

  // Handle close
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetRef.current?.close();
    setTimeout(onClose, 300);
  };

  // Get language label
  const getLanguageLabel = () => {
    return LANGUAGES.find(lang => lang.value === sourceLanguage)?.label || "English";
  };

  // Format duration display
  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
  };

  // Reset when opened
  React.useEffect(() => {
    if (isOpen) {
      bottomSheetRef.current?.snapToIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: bgColor }}
      handleIndicatorStyle={{ backgroundColor: textSecondary }}
      enableDynamicSizing={false}
      animateOnMount={true}
    >
      {/* Header - Fixed at top, outside scroll view */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 16,
          backgroundColor: bgColor,
          borderBottomWidth: 1,
          borderBottomColor: borderColor,
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            color: textPrimary,
            flex: 1,
          }}
        >
          AI Magic Writer
        </Text>
        <Pressable
          onPress={handleClose}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: cardBg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={20} color={textPrimary} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Scrollable Content */}
      <BottomSheetScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: Math.max(insets.bottom + 32, 80),
        }}
        showsVerticalScrollIndicator={true}
        bounces={true}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
          {/* Topic Input with Voice Recording */}
          <View style={{ marginBottom: 32 }}>
            <TextInput
              value={topic}
              onChangeText={setTopic}
              placeholder="Describe what you would like to talk about.&#10;Eg: The history of Teleprompters"
              placeholderTextColor={textSecondary}
              multiline
              editable={!isRecording}
              style={{
                backgroundColor: cardBg,
                borderRadius: 16,
                padding: 16,
                paddingBottom: 60,
                fontSize: 16,
                color: textPrimary,
                minHeight: 150,
                textAlignVertical: "top",
                borderWidth: 1,
                borderColor: borderColor,
              }}
            />
            {/* Bottom Action Buttons */}
            <View
              style={{
                position: "absolute",
                bottom: 16,
                left: 16,
                right: 16,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {/* Voice Recording Button */}
              <Pressable
                onPress={handleVoiceRecording}
                style={{
                  backgroundColor: isRecording ? "#EF4444" : (isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)"),
                  borderRadius: 24,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Mic size={16} color={isRecording ? "#FFFFFF" : textPrimary} />
                <Text style={{ color: isRecording ? "#FFFFFF" : textPrimary, fontSize: 14, fontWeight: "600" }}>
                  {isRecording ? "Recording..." : "Voice"}
                </Text>
              </Pressable>

              {/* Paste Button */}
              <Pressable
                onPress={handlePaste}
                style={{
                  backgroundColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)",
                  borderRadius: 24,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <ClipboardIcon size={16} color={textPrimary} />
                <Text style={{ color: textPrimary, fontSize: 14, fontWeight: "600" }}>
                  Paste
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Source Language Dropdown */}
          <View style={{ marginBottom: 32 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: textPrimary,
                marginBottom: 16,
              }}
            >
              Source Language
            </Text>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger>
                <View
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: borderColor,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: textPrimary, fontSize: 16, fontWeight: "500" }}>
                    {getLanguageLabel()}
                  </Text>
                  <Text style={{ color: textSecondary, fontSize: 16 }}>▼</Text>
                </View>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content>
                {LANGUAGES.map((lang) => (
                  <DropdownMenu.Item
                    key={lang.value}
                    onSelect={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSourceLanguage(lang.value);
                    }}
                  >
                    <DropdownMenu.ItemTitle>{lang.label}</DropdownMenu.ItemTitle>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </View>

          {/* Live Data Toggle */}
          <View style={{ marginBottom: 32 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: cardBg,
                borderRadius: 12,
                padding: 16,
                borderWidth: 1,
                borderColor: useLiveData ? "#FF9800" : borderColor,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: useLiveData ? "rgba(255, 152, 0, 0.2)" : (isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)"),
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <Globe size={22} color={useLiveData ? "#FF9800" : textSecondary} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: textPrimary,
                      marginBottom: 2,
                    }}
                  >
                    Live Data
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: textSecondary,
                    }}
                  >
                    Connect to Google Search for real-time data
                  </Text>
                </View>
              </View>
              <Switch
                value={useLiveData}
                onValueChange={(value) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setUseLiveData(value);
                }}
                trackColor={{ false: isDark ? "#39393D" : "#E9E9EA", true: "#FF9800" }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={isDark ? "#39393D" : "#E9E9EA"}
              />
            </View>
            {useLiveData && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 8,
                  paddingHorizontal: 4,
                }}
              >
                <Wifi size={14} color="#4CAF50" strokeWidth={2} />
                <Text
                  style={{
                    fontSize: 12,
                    color: "#4CAF50",
                    marginLeft: 6,
                  }}
                >
                  AI will use Google Search for current information
                </Text>
              </View>
            )}
          </View>

          {/* Duration Slider */}
          <View style={{ marginBottom: 32 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: textPrimary,
                marginBottom: 8,
              }}
            >
              Duration
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: textSecondary,
                marginBottom: 16,
              }}
            >
              {formatDuration(duration)}
            </Text>
            <Slider
              value={duration}
              onValueChange={setDuration}
              minimumValue={15}
              maximumValue={180}
              step={15}
              minimumTrackTintColor="#FF9800"
              maximumTrackTintColor={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
              thumbTintColor="#FFFFFF"
              style={{ height: 40 }}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 8,
              }}
            >
              <Text style={{ color: textSecondary, fontSize: 14 }}>15s</Text>
              <Text style={{ color: textSecondary, fontSize: 14 }}>3m</Text>
            </View>
          </View>

          {/* Format */}
          <View style={{ marginBottom: 32 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: textPrimary,
                marginBottom: 16,
              }}
            >
              Format
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {FORMATS.map((format) => (
                <Pressable
                  key={format}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedFormat(format);
                  }}
                  style={{
                    backgroundColor:
                      selectedFormat === format
                        ? "#FF9800"
                        : isDark
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(0, 0, 0, 0.05)",
                    borderRadius: 24,
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    borderWidth: 1,
                    borderColor:
                      selectedFormat === format
                        ? "#FF9800"
                        : isDark
                        ? "rgba(255, 255, 255, 0.15)"
                        : "rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <Text
                    style={{
                      color: selectedFormat === format ? "#000000" : textPrimary,
                      fontSize: 16,
                      fontWeight: selectedFormat === format ? "600" : "400",
                    }}
                  >
                    {format}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Tone of Voice */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: textPrimary,
                marginBottom: 16,
              }}
            >
              Tone of Voice
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {TONES.map((tone) => (
                <Pressable
                  key={tone}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedTone(tone);
                  }}
                  style={{
                    backgroundColor:
                      selectedTone === tone
                        ? "#FF9800"
                        : isDark
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(0, 0, 0, 0.05)",
                    borderRadius: 24,
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    borderWidth: 1,
                    borderColor:
                      selectedTone === tone
                        ? "#FF9800"
                        : isDark
                        ? "rgba(255, 255, 255, 0.15)"
                        : "rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <Text
                    style={{
                      color: selectedTone === tone ? "#000000" : textPrimary,
                      fontSize: 16,
                      fontWeight: selectedTone === tone ? "600" : "400",
                    }}
                  >
                    {tone}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Generate Button - Inside scroll view */}
          <View
            style={{
              marginTop: 16,
              marginBottom: 8,
            }}
          >
            <Pressable
              onPress={handleGenerate}
              style={({ pressed }) => ({
                borderRadius: 24,
                overflow: 'hidden',
                opacity: pressed ? 0.9 : 1,
                shadowColor: "#FF6B00",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 8,
              })}
            >
              <LinearGradient
                colors={['#FF8C00', '#FF6B00']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  paddingVertical: 18,
                  borderRadius: 24,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                }}
              >
                <Sparkles size={22} color="#FFFFFF" strokeWidth={2.5} />
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 18,
                    fontWeight: "700",
                    letterSpacing: 0.5,
                  }}
                >
                  Generate Script
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

        </BottomSheetScrollView>
    </BottomSheet>
  );
}
