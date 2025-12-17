import React, { useState, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from "react";
import { View, Text, Pressable, Animated, Easing, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { X, Mic, Keyboard } from "lucide-react-native";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import { transcribeAudio } from "../api/transcribe-audio";
import * as Haptics from "expo-haptics";
import { usePreferencesStore } from "../state/preferences";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from "@gorhom/bottom-sheet";
import type { BottomSheetBackdropProps } from "@gorhom/bottom-sheet";

interface AIVoiceInputBottomSheetProps {
  onComplete: (text: string, recordingUri?: string) => void;
}

export interface AIVoiceInputBottomSheetRef {
  open: () => void;
  close: () => void;
}

const AIVoiceInputBottomSheet = forwardRef<AIVoiceInputBottomSheetRef, AIVoiceInputBottomSheetProps>(
  ({ onComplete }, ref) => {
    const insets = useSafeAreaInsets();
    const bottomSheetRef = React.useRef<BottomSheet>(null);

    const [inputMode, setInputMode] = useState<"voice" | "text">("voice");
    const [isRecording, setIsRecording] = useState(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [recordedText, setRecordedText] = useState("");
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [textInput, setTextInput] = useState("");

    // Theme support
    const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
    const isDark = effectiveColorScheme === "dark";

    // Dynamic theme colors
    const bgColor = isDark ? "#000000" : "#FFFFFF";
    const textPrimary = isDark ? "#FFFFFF" : "#000000";
    const textSecondary = isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(0, 0, 0, 0.6)";
    const closeBtnBg = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
    const rippleColor = isDark ? "rgba(0, 122, 255, 0.3)" : "rgba(0, 122, 255, 0.2)";
    const inputBg = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
    const inputBorder = isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)";
    const placeholderColor = isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)";
    const inactiveIconColor = isDark ? "#9CA3AF" : "#6B7280"; // Gray for inactive toggle icons

    // Animation values
    const pulseAnim = useState(new Animated.Value(1))[0];
    const rippleAnim1 = useState(new Animated.Value(0))[0];
    const rippleAnim2 = useState(new Animated.Value(0))[0];

    // Snap points for bottom sheet - default to 100% (full screen)
    const snapPoints = useMemo(() => ["100%"], []);

    // Expose methods to parent
    useImperativeHandle(ref, () => ({
      open: () => bottomSheetRef.current?.snapToIndex(0),
      close: () => bottomSheetRef.current?.close(),
    }));

    // Generic prompt
    const getPromptText = () => {
      return "Tell me about your\nvideo idea in 10 words?";
    };

    useEffect(() => {
      // Pulse animation for the button
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      return () => pulse.stop();
    }, [pulseAnim]);

    useEffect(() => {
      if (isRecording) {
        // Ripple animation
        const ripple1 = Animated.loop(
          Animated.timing(rippleAnim1, {
            toValue: 1,
            duration: 2000,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          })
        );
        const ripple2 = Animated.loop(
          Animated.timing(rippleAnim2, {
            toValue: 1,
            duration: 2000,
            delay: 1000,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          })
        );
        ripple1.start();
        ripple2.start();

        return () => {
          ripple1.stop();
          ripple2.stop();
          rippleAnim1.setValue(0);
          rippleAnim2.setValue(0);
        };
      }
    }, [isRecording, rippleAnim1, rippleAnim2]);

    // Cleanup recording on unmount
    useEffect(() => {
      return () => {
        const cleanup = async () => {
          if (recording) {
            try {
              await recording.stopAndUnloadAsync();
              await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: false,
              }).catch(() => {});
            } catch (e) {
              console.log("Cleanup recording on unmount:", e);
            }
          }
        };
        cleanup();
      };
    }, [recording]);

    const startRecording = async () => {
      try {
        await Audio.requestPermissionsAsync();
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(recording);
        setIsRecording(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch (err) {
        console.error("Failed to start recording", err);
      }
    };

    const stopRecording = async () => {
      if (!recording) return;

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
        console.log("Reset audio mode:", e);
      }

      const uri = recordingToStop.getURI();

      // Transcribe the audio
      if (uri) {
        setIsTranscribing(true);
        try {
          const transcribedText = await transcribeAudio(uri);
          setRecordedText(transcribedText || "");
          // Call onComplete with transcribed text and recording URI
          onComplete(transcribedText || "", uri);
        } catch (error) {
          console.error("Transcription failed:", error);
          setRecordedText("");
        } finally {
          setIsTranscribing(false);
        }
      }
    };

    const handleRecord = () => {
      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    };

    const handleModeToggle = (mode: "voice" | "text") => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setInputMode(mode);
    };

    const handleGenerateFromText = () => {
      if (textInput.trim()) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onComplete(textInput.trim());
      }
    };

    const handleClose = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      bottomSheetRef.current?.close();
    };

    // Render backdrop
    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

    return (
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: bgColor }}
        handleIndicatorStyle={{ backgroundColor: textSecondary }}
      >
        <BottomSheetView style={{ flex: 1, backgroundColor: bgColor }}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <ScrollView
              contentContainerStyle={{
                paddingBottom: insets.bottom + 20,
                flexGrow: 1,
              }}
              showsVerticalScrollIndicator={false}
            >
              {/* Close Button */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  paddingHorizontal: 20,
                  paddingTop: 10,
                }}
              >
                <Pressable
                  onPress={handleClose}
                  style={({ pressed }) => ({
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: closeBtnBg,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <X size={20} color={textPrimary} strokeWidth={2} />
                </Pressable>
              </View>

              {/* Title */}
              <View style={{ alignItems: "center", marginTop: 20, paddingHorizontal: 40 }}>
                <Text
                  style={{
                    fontSize: 32,
                    fontWeight: "bold",
                    color: textPrimary,
                    textAlign: "center",
                    lineHeight: 38,
                  }}
                >
                  {getPromptText()}
                </Text>
              </View>

              {/* Mode Toggle Buttons */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 16,
                  marginTop: 32,
                  paddingHorizontal: 40,
                }}
              >
                <Pressable
                  onPress={() => handleModeToggle("voice")}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                    paddingHorizontal: 24,
                    borderRadius: 25,
                    backgroundColor: inputMode === "voice" ? "#007AFF" : inputBg,
                    opacity: pressed ? 0.8 : 1,
                    gap: 8,
                  })}
                >
                  <Mic
                    size={20}
                    color={inputMode === "voice" ? (isDark ? "#FFFFFF" : "#000000") : inactiveIconColor}
                    strokeWidth={2}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
                      color: inputMode === "voice" ? (isDark ? "#FFFFFF" : "#000000") : inactiveIconColor,
                    }}
                  >
                    Voice
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleModeToggle("text")}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                    paddingHorizontal: 24,
                    borderRadius: 25,
                    backgroundColor: inputMode === "text" ? "#007AFF" : inputBg,
                    opacity: pressed ? 0.8 : 1,
                    gap: 8,
                  })}
                >
                  <Keyboard
                    size={20}
                    color={inputMode === "text" ? (isDark ? "#FFFFFF" : "#000000") : inactiveIconColor}
                    strokeWidth={2}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
                      color: inputMode === "text" ? (isDark ? "#FFFFFF" : "#000000") : inactiveIconColor,
                    }}
                  >
                    Text
                  </Text>
                </Pressable>
              </View>

              {/* Voice Mode */}
              {inputMode === "voice" && (
                <View style={{ alignItems: "center", marginTop: 50, flex: 1 }}>
                  {/* Record Button with Ripples */}
                  <View style={{ position: "relative", alignItems: "center", justifyContent: "center" }}>
                    {isRecording && (
                      <>
                        <Animated.View
                          style={{
                            position: "absolute",
                            width: 240,
                            height: 240,
                            borderRadius: 120,
                            backgroundColor: rippleColor,
                            opacity: rippleAnim1.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.6, 0],
                            }),
                            transform: [
                              {
                                scale: rippleAnim1.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [0.8, 1.5],
                                }),
                              },
                            ],
                          }}
                        />
                        <Animated.View
                          style={{
                            position: "absolute",
                            width: 240,
                            height: 240,
                            borderRadius: 120,
                            backgroundColor: rippleColor,
                            opacity: rippleAnim2.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.6, 0],
                            }),
                            transform: [
                              {
                                scale: rippleAnim2.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [0.8, 1.5],
                                }),
                              },
                            ],
                          }}
                        />
                      </>
                    )}

                    <Pressable onPress={handleRecord}>
                      <Animated.View
                        style={{
                          width: 200,
                          height: 200,
                          borderRadius: 100,
                          backgroundColor: "#007AFF",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: [{ scale: pulseAnim }],
                        }}
                      >
                        <Mic size={60} color="#FFFFFF" strokeWidth={2.5} />
                        <Text
                          style={{
                            marginTop: 16,
                            fontSize: 18,
                            fontWeight: "600",
                            color: "#FFFFFF",
                          }}
                        >
                          {isRecording ? "Tap to Stop" : isTranscribing ? "Transcribing..." : "Tap to Start"}
                        </Text>
                      </Animated.View>
                    </Pressable>
                  </View>
                </View>
              )}

              {/* Text Mode */}
              {inputMode === "text" && (
                <View style={{ paddingHorizontal: 40, marginTop: 40, flex: 1 }}>
                  <TextInput
                    value={textInput}
                    onChangeText={setTextInput}
                    placeholder="Describe your video idea..."
                    placeholderTextColor={placeholderColor}
                    multiline
                    autoFocus
                    style={{
                      backgroundColor: inputBg,
                      borderRadius: 16,
                      padding: 20,
                      fontSize: 16,
                      color: textPrimary,
                      minHeight: 160,
                      textAlignVertical: "top",
                      borderWidth: 1,
                      borderColor: inputBorder,
                    }}
                  />
                  <Text
                    style={{
                      marginTop: 12,
                      fontSize: 14,
                      color: textSecondary,
                      textAlign: "center",
                    }}
                  >
                    Describe your idea in a few words or sentences
                  </Text>

                  {/* Generate Button */}
                  <View className="w-full px-6" style={{ marginTop: 32 }}>
                    <Pressable
                      onPress={handleGenerateFromText}
                      disabled={!textInput.trim() || isTranscribing}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.85 : 1,
                        width: "100%",
                      })}
                    >
                      <LinearGradient
                        colors={
                          textInput.trim()
                            ? ["#007AFF", "#0051D5"]
                            : isDark
                            ? ["rgba(58, 58, 60, 1)", "rgba(44, 44, 46, 1)"]
                            : ["rgba(229, 229, 234, 1)", "rgba(209, 209, 214, 1)"]
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          paddingVertical: 18,
                          paddingHorizontal: 32,
                          borderRadius: 16,
                          alignItems: "center",
                          shadowColor: textInput.trim() ? "#007AFF" : "#000000",
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: textInput.trim() ? 0.4 : 0.15,
                          shadowRadius: 12,
                          elevation: 8,
                        }}
                      >
                        <Text
                          style={{
                            color: textInput.trim()
                              ? "#FFFFFF"
                              : isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(60, 60, 67, 0.5)",
                            fontSize: 18,
                            fontWeight: "700",
                            letterSpacing: -0.3,
                          }}
                        >
                          Generate Script
                        </Text>
                      </LinearGradient>
                    </Pressable>
                  </View>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </BottomSheetView>
      </BottomSheet>
    );
  }
);

AIVoiceInputBottomSheet.displayName = "AIVoiceInputBottomSheet";

export default AIVoiceInputBottomSheet;
