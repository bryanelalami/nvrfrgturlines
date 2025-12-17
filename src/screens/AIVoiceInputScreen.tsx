import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { View, Text, Pressable, TextInput, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { X, Mic, Clipboard as ClipboardIcon, Sparkles } from "lucide-react-native";
import { Audio } from "expo-av";
import { transcribeAudio } from "../api/transcribe-audio";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import Slider from "@react-native-community/slider";
import * as DropdownMenu from "zeego/dropdown-menu";
import { usePreferencesStore } from "../state/preferences";

interface AIVoiceInputScreenProps {
  route: any;
  navigation: any;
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

export default function AIVoiceInputScreen({ route, navigation }: AIVoiceInputScreenProps) {
  const insets = useSafeAreaInsets();
  const { scriptType } = route.params || {};
  const bottomSheetRef = useRef<BottomSheet>(null);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // State
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState(60); // Duration in seconds (15-180)
  const [selectedFormat, setSelectedFormat] = useState("Speech");
  const [selectedTone, setSelectedTone] = useState("Professional");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Snap points - medium, large, and full-screen (with safe area)
  const snapPoints = useMemo(() => ["65%", "85%", "100%"], []);

  // Theme colors
  const bgColor = isDark ? "#1C1C1E" : "#FFFFFF";
  const cardBg = isDark ? "#2C2C2E" : "#F2F2F7";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const borderColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";

  // Handle backdrop press
  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        pressBehavior="close"
      />
    ),
    []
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
  const handleVoiceRecording = async () => {
    if (isRecording) {
      // Stop recording
      await stopRecording();
    } else {
      // Start recording
      await startRecording();
    }
  };

  const startRecording = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      console.log("[AIVoiceInput] Requesting permissions...");
      const permission = await Audio.requestPermissionsAsync();

      if (permission.status !== "granted") {
        console.log("[AIVoiceInput] Permission denied");
        Alert.alert("Permission Required", "Please grant microphone permission to record audio.");
        return;
      }

      console.log("[AIVoiceInput] Setting audio mode...");
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      console.log("[AIVoiceInput] Starting recording...");
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(newRecording);
      setIsRecording(true);
      console.log("[AIVoiceInput] Recording started");
    } catch (err) {
      console.error("[AIVoiceInput] Failed to start recording", err);
      Alert.alert("Error", "Failed to start recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    console.log("[AIVoiceInput] Stopping recording...");
    if (!recording) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setIsRecording(false);

      const recordingToStop = recording;
      setRecording(null);

      await recordingToStop.stopAndUnloadAsync();

      // Reset audio mode
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: false,
        });
      } catch (e) {
        console.log("[AIVoiceInput] Reset audio mode:", e);
      }

      const uri = recordingToStop.getURI();
      console.log("[AIVoiceInput] Recording stopped, URI:", uri);

      if (!uri) {
        console.error("[AIVoiceInput] No recording URI available");
        return;
      }

      // Show transcribing state
      setIsTranscribing(true);

      // Transcribe the audio using OpenAI's speech-to-text
      console.log("[AIVoiceInput] Transcribing audio...");
      const transcription = await transcribeAudio(uri);
      console.log("[AIVoiceInput] Transcription result:", transcription);

      setTopic(transcription);
      setIsTranscribing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("[AIVoiceInput] Error processing recording:", error);
      Alert.alert("Error", "Failed to transcribe audio. Please try again.");
      setIsRecording(false);
      setIsTranscribing(false);
    }
  };

  // Handle generate
  const handleGenerate = () => {
    if (!topic.trim()) {
      Alert.alert("Topic Required", "Please describe what you would like to talk about or use voice recording.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.navigate("AIScriptLoading", {
      scriptType,
      userInput: topic.trim(),
      duration,
      format: selectedFormat,
      tone: selectedTone,
      sourceLanguage,
    });
  };

  // Handle close
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetRef.current?.close();
    setTimeout(() => navigation.goBack(), 300);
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

  // Open bottom sheet when screen mounts - default to full screen
  useEffect(() => {
    setTimeout(() => {
      bottomSheetRef.current?.snapToIndex(2);
    }, 100);
  }, []);

  return (
    <View className="flex-1" style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}>
      <BottomSheet
        ref={bottomSheetRef}
        index={2}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        onClose={() => navigation.goBack()}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: bgColor }}
        handleIndicatorStyle={{ backgroundColor: textSecondary }}
        topInset={insets.top}
      >
        {/* Header */}
        <BottomSheetView
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingBottom: 16,
          }}
        >
          <View style={{ width: 40 }} />
          <Text
            style={{
              fontSize: 28,
              fontWeight: "700",
              color: textPrimary,
            }}
          >
            Generate with AI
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
        </BottomSheetView>

        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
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
                  disabled={isTranscribing}
                  style={{
                    backgroundColor: isRecording ? "#EF4444" : (isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)"),
                    borderRadius: 24,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    opacity: isTranscribing ? 0.5 : 1,
                  }}
                >
                  <Mic size={16} color={isRecording ? "#FFFFFF" : textPrimary} />
                  <Text style={{ color: isRecording ? "#FFFFFF" : textPrimary, fontSize: 14, fontWeight: "600" }}>
                    {isTranscribing ? "Transcribing..." : isRecording ? "Recording..." : "Voice"}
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
            <View style={{ marginBottom: 32 }}>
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

            {/* Generate Button */}
            <View style={{ marginTop: 16, marginBottom: 32 }}>
              <Pressable
                onPress={handleGenerate}
                disabled={isRecording || isTranscribing}
                style={{
                  backgroundColor: "#FF9800",
                  borderRadius: 16,
                  paddingVertical: 18,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  opacity: (isRecording || isTranscribing) ? 0.5 : 1,
                }}
              >
                <Text
                  style={{
                    color: "#000000",
                    fontSize: 18,
                    fontWeight: "700",
                  }}
                >
                  Generate
                </Text>
                <Sparkles size={20} color="#000000" strokeWidth={2.5} />
              </Pressable>
            </View>
          </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}
