import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Animated,
  Dimensions,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  Eye,
  Mic,
  Camera,
  Sparkles,
  CheckCircle2,
  X,
  ChevronRight,
  Zap,
  Video,
} from "lucide-react-native";
import { usePreferencesStore } from "../state/preferences";
import { useOnboardingStore } from "../state/onboarding";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const setHasSeenOnboarding = useOnboardingStore((s) => s.setHasSeenOnboarding);
  const setUserPreferences = useOnboardingStore((s) => s.setUserPreferences);
  const isDark = effectiveColorScheme === "dark";

  // Form state
  const [selectedContentType, setSelectedContentType] = useState<string | null>(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scrollAnim = useRef(new Animated.Value(0)).current;

  const totalSteps = 6; // Increased to 6 to include new first screen
  const progressPercentage = (currentStep / (totalSteps - 1)) * 100;

  // Color scheme
  const colors = {
    background: isDark ? "#000000" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#8E8E93" : "#6C6C70",
    buttonPrimary: isDark ? "#0EA5E9" : "#007AFF",
    buttonText: "#FFFFFF",
    cardBg: isDark ? "#1C1C1E" : "#F2F2F7",
    cardBorder: isDark ? "#2C2C2E" : "#E5E5EA",
    selectedBorder: isDark ? "#0EA5E9" : "#007AFF",
    progressBg: isDark ? "#2C2C2E" : "#E5E5EA",
    progressFill: isDark ? "#0EA5E9" : "#007AFF",
  };

  // Animate progress bar
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progressPercentage,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  // Continuous scrolling animation for teleprompter text
  useEffect(() => {
    if (currentStep === 0) {
      Animated.loop(
        Animated.timing(scrollAnim, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      scrollAnim.setValue(0);
    }
  }, [currentStep]);

  // Fade animation on step change
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (currentStep === totalSteps - 1) {
      // Complete onboarding
      setUserPreferences({
        primaryUseCase: selectedContentType ? [selectedContentType] : [],
        experienceLevel: "beginner",
        contentType: [],
        referralSource: "organic",
      });
      setHasSeenOnboarding(true);
      onComplete();
      return;
    }

    setCurrentStep(currentStep + 1);
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUserPreferences({
      primaryUseCase: [],
      experienceLevel: "beginner",
      contentType: [],
      referralSource: "skipped",
    });
    setHasSeenOnboarding(true);
    onComplete();
  };

  // Step 0: Teleprompter Demo - NEW FIRST SCREEN
  if (currentStep === 0) {
    const teleprompterText = [
      "Welcome to the future of video creation.",
      "With our AI-powered teleprompter,",
      "you'll never forget a line again.",
      "Simply read your script naturally,",
      "and we'll handle the rest.",
      "Perfect eye contact, every time.",
      "Professional videos made easy.",
    ];

    const scrollTranslate = scrollAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -200],
    });

    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Animated.View
          style={{
            flex: 1,
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 20,
            paddingHorizontal: 24,
            opacity: fadeAnim,
          }}
        >
          {/* Language Selector - Top Right */}
          <View style={{ alignItems: "flex-end", marginBottom: 30 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: colors.cardBg,
                gap: 6,
              }}
            >
              <Text style={{ fontSize: 18 }}>🇺🇸</Text>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: "600" }}>EN</Text>
            </View>
          </View>

          {/* Phone Mockup with Teleprompter */}
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <View
              style={{
                width: SCREEN_WIDTH * 0.68,
                height: SCREEN_HEIGHT * 0.42,
                borderRadius: 40,
                backgroundColor: "#000000",
                borderWidth: 12,
                borderColor: "#1C1C1E",
                overflow: "hidden",
                shadowColor: "#000000",
                shadowOffset: { width: 0, height: 20 },
                shadowOpacity: 0.3,
                shadowRadius: 30,
                elevation: 20,
              }}
            >
              {/* Status Bar */}
              <View
                style={{
                  height: 44,
                  backgroundColor: "rgba(0, 0, 0, 0.95)",
                  justifyContent: "center",
                  paddingHorizontal: 20,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "600" }}>2:10</Text>
                <View style={{ flex: 1 }} />
                <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
                  <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: "#FFFFFF" }} />
                  <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: "#FFFFFF" }} />
                  <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: "#FFFFFF" }} />
                  <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: "#FFFFFF" }} />
                </View>
              </View>

              {/* Teleprompter Text Area with Scrolling Animation */}
              <View
                style={{
                  flex: 1,
                  backgroundColor: "rgba(20, 20, 25, 0.95)",
                  paddingHorizontal: 20,
                  paddingVertical: 30,
                  overflow: "hidden",
                }}
              >
                <Animated.View
                  style={{
                    transform: [{ translateY: scrollTranslate }],
                  }}
                >
                  {teleprompterText.map((line, index) => (
                    <Text
                      key={index}
                      style={{
                        color: "#FFFFFF",
                        fontSize: 18,
                        lineHeight: 28,
                        textAlign: "center",
                        marginBottom: 12,
                        fontWeight: "500",
                      }}
                    >
                      {line}
                    </Text>
                  ))}
                </Animated.View>
              </View>

              {/* Bottom Camera Controls Mockup */}
              <View
                style={{
                  height: 90,
                  backgroundColor: "rgba(0, 0, 0, 0.95)",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingBottom: 10,
                }}
              >
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: "#FFFFFF",
                    borderWidth: 5,
                    borderColor: "rgba(255, 255, 255, 0.3)",
                  }}
                />
              </View>
            </View>
          </View>

          {/* Headline Text */}
          <Text
            style={{
              fontSize: 30,
              fontWeight: "800",
              color: colors.text,
              textAlign: "center",
              marginBottom: 32,
              lineHeight: 36,
              paddingHorizontal: 8,
            }}
          >
            Never forget a line{"\n"}while recording your video
          </Text>

          {/* Spacer to push buttons to bottom */}
          <View style={{ flex: 1, minHeight: 20 }} />

          {/* Get Started Button */}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => ({
              backgroundColor: "#007AFF",
              paddingVertical: 18,
              borderRadius: 16,
              alignItems: "center",
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: "#007AFF",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.35,
              shadowRadius: 16,
              elevation: 8,
              marginBottom: 16,
            })}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "700", letterSpacing: 0.3 }}>
              Get Started
            </Text>
          </Pressable>

          {/* Sign In Link */}
          <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, paddingBottom: 8 }}>
            <Text style={{ color: colors.text, fontSize: 16 }}>
              Already have an account?
            </Text>
            <Pressable onPress={handleSkip}>
              <Text style={{ color: "#007AFF", fontSize: 16, fontWeight: "600" }}>
                Sign In
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Step 1: Welcome & Value Proposition (previously Step 0)
  if (currentStep === 1) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Animated.View
          style={{
            flex: 1,
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 20,
            paddingHorizontal: 24,
            opacity: fadeAnim,
          }}
        >
          {/* Skip button */}
          <View style={{ alignItems: "flex-end", marginBottom: 20 }}>
            <Pressable
              onPress={handleSkip}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                padding: 8,
              })}
            >
              <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: "600" }}>
                Skip
              </Text>
            </Pressable>
          </View>

          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingBottom: 20 }}>
            {/* App Icon */}
            <View
              style={{
                width: 90,
                height: 90,
                borderRadius: 20,
                backgroundColor: colors.buttonPrimary,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <Video size={48} color="#FFFFFF" strokeWidth={2} />
            </View>

            {/* Headline */}
            <Text
              style={{
                fontSize: 28,
                fontWeight: "700",
                color: colors.text,
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              Never Forget Your Lines
            </Text>

            {/* Subtext */}
            <Text
              style={{
                fontSize: 15,
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 21,
                marginBottom: 32,
                paddingHorizontal: 20,
              }}
            >
              AI-powered teleprompter that listens to your voice and fixes your eye contact
            </Text>

            {/* Feature highlights - More compact */}
            <View style={{ width: "100%", gap: 13 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.cardBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Mic size={22} color={colors.buttonPrimary} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Voice-Activated Scrolling
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                    Automatically follows your pace
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.cardBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Eye size={22} color={colors.buttonPrimary} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Eye Contact Correction
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                    AI fixes your gaze in post
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.cardBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Sparkles size={22} color={colors.buttonPrimary} strokeWidth={2} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    AI Script Writing
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                    Generate scripts in seconds
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Get Started Button */}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => ({
              backgroundColor: colors.buttonPrimary,
              paddingVertical: 16,
              borderRadius: 16,
              alignItems: "center",
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={{ color: colors.buttonText, fontSize: 18, fontWeight: "700" }}>
              Get Started
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  // Step 2: How Teleprompter Works (previously Step 1)
  if (currentStep === 2) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Header with Progress */}
        <View
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 16,
          }}
        >
          {/* Close button - top right */}
          <View style={{ alignItems: "flex-end", marginBottom: 16 }}>
            <Pressable
              onPress={handleSkip}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <X size={18} color={colors.textSecondary} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Centered Progress Indicator */}
          <View style={{ alignItems: "center" }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((step) => (
                <View
                  key={step}
                  style={{
                    width: step === currentStep ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: step <= currentStep ? colors.buttonPrimary : colors.progressBg,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <Animated.View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 10,
            paddingBottom: insets.bottom + 20,
            opacity: fadeAnim,
            justifyContent: "space-between",
          }}
        >
          <View>
            {/* Title */}
            <Text
              style={{
                fontSize: 26,
                fontWeight: "700",
                color: colors.text,
                marginBottom: 14,
              }}
            >
              How It Works
            </Text>

            {/* Steps - More compact */}
            <View style={{ gap: 16 }}>
              <View style={{ flexDirection: "row", gap: 14 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.buttonPrimary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>1</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 3 }}
                  >
                    Write or Generate Script
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 19 }}>
                    Type your own script or let AI write it for you in seconds
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 14 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.buttonPrimary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>2</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 3 }}
                  >
                    Position Your Camera
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 19 }}>
                    Set up your phone or camera. The text appears right on screen
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 14 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.buttonPrimary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>3</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 3 }}
                  >
                    Start Recording
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 19 }}>
                    Hit record and read naturally. The teleprompter listens to you
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 14 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.buttonPrimary,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>4</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 3 }}
                  >
                    AI Enhances Your Video
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 19 }}>
                    Automatic captions and eye contact correction applied
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Continue Button - Apple HIG style */}
          <View style={{ alignItems: "center" }}>
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => ({
                width: "100%",
                backgroundColor: colors.buttonPrimary,
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
                shadowColor: colors.buttonPrimary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              })}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 17, fontWeight: "600" }}>
                Continue
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Step 3: Voice-Activated Scrolling (previously Step 2)
  if (currentStep === 3) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Header with Progress */}
        <View
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 16,
          }}
        >
          {/* Close button - top right */}
          <View style={{ alignItems: "flex-end", marginBottom: 16 }}>
            <Pressable
              onPress={handleSkip}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <X size={18} color={colors.textSecondary} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Centered Progress Indicator */}
          <View style={{ alignItems: "center" }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((step) => (
                <View
                  key={step}
                  style={{
                    width: step === currentStep ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: step <= currentStep ? colors.buttonPrimary : colors.progressBg,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <Animated.View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 10,
            paddingBottom: insets.bottom + 20,
            opacity: fadeAnim,
            justifyContent: "space-between",
          }}
        >
          <View>
            {/* Screenshot */}
            <View
              style={{
                width: "100%",
                height: 280,
                borderRadius: 16,
                backgroundColor: isDark ? "#1C1C1E" : "#F2F2F7",
                overflow: "hidden",
                marginBottom: 20,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                source={require("../../assets/icon-1762108601872.png")}
                style={{
                  width: "90%",
                  height: "90%",
                  resizeMode: "contain",
                }}
              />
              {/* Mic Icon Overlay */}
              <View
                style={{
                  position: "absolute",
                  bottom: 16,
                  right: 16,
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.buttonPrimary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Mic size={24} color="#FFFFFF" strokeWidth={2.5} />
              </View>
            </View>

            {/* Title */}
            <Text
              style={{
                fontSize: 26,
                fontWeight: "700",
                color: colors.text,
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              Voice-Activated Scrolling
            </Text>

            {/* Description */}
            <Text
              style={{
                fontSize: 15,
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 21,
                marginBottom: 20,
                paddingHorizontal: 12,
              }}
            >
              The teleprompter listens to your voice and scrolls automatically at your natural pace
            </Text>

            {/* Benefits - Compact */}
            <View
              style={{
                width: "100%",
                backgroundColor: colors.cardBg,
                borderRadius: 14,
                padding: 16,
                gap: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    No Manual Scrolling
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    Focus on your performance
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Perfect Timing
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    Text waits when you pause
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Natural Flow
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    Read at your own speed
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Continue Button - Apple HIG style */}
          <View style={{ alignItems: "center" }}>
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => ({
                width: "100%",
                backgroundColor: colors.buttonPrimary,
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
                shadowColor: colors.buttonPrimary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              })}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 17, fontWeight: "600" }}>
                Continue
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Step 4: Eye Contact Correction (previously Step 3)
  if (currentStep === 4) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Header with Progress */}
        <View
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 16,
          }}
        >
          {/* Close button - top right */}
          <View style={{ alignItems: "flex-end", marginBottom: 16 }}>
            <Pressable
              onPress={handleSkip}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <X size={18} color={colors.textSecondary} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Centered Progress Indicator */}
          <View style={{ alignItems: "center" }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((step) => (
                <View
                  key={step}
                  style={{
                    width: step === currentStep ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: step <= currentStep ? colors.buttonPrimary : colors.progressBg,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <Animated.View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 10,
            paddingBottom: insets.bottom + 20,
            opacity: fadeAnim,
            justifyContent: "space-between",
          }}
        >
          <View>
            {/* Screenshot */}
            <View
              style={{
                width: "100%",
                height: 280,
                borderRadius: 16,
                backgroundColor: isDark ? "#1C1C1E" : "#F2F2F7",
                overflow: "hidden",
                marginBottom: 20,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                source={require("../../assets/icon-1762108601872.png")}
                style={{
                  width: "90%",
                  height: "90%",
                  resizeMode: "contain",
                }}
              />
              {/* Eye Icon Overlay */}
              <View
                style={{
                  position: "absolute",
                  bottom: 16,
                  right: 16,
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: colors.buttonPrimary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Eye size={24} color="#FFFFFF" strokeWidth={2.5} />
              </View>
            </View>

            {/* Title */}
            <Text
              style={{
                fontSize: 26,
                fontWeight: "700",
                color: colors.text,
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              AI Eye Contact Fix
            </Text>

            {/* Description */}
            <Text
              style={{
                fontSize: 15,
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 21,
                marginBottom: 20,
                paddingHorizontal: 12,
              }}
            >
              Look at the text while recording. AI automatically fixes your gaze to look at the camera
            </Text>

            {/* Benefits - Compact */}
            <View
              style={{
                width: "100%",
                backgroundColor: colors.cardBg,
                borderRadius: 14,
                padding: 16,
                gap: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Perfect Eye Contact
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    Looks like you're staring at the camera
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Read Comfortably
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    No more awkward glancing
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={20} color={colors.buttonPrimary} strokeWidth={2.5} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
                    Professional Results
                  </Text>
                  <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 1 }}>
                    Studio-quality videos every time
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Continue Button - Apple HIG style */}
          <View style={{ alignItems: "center" }}>
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => ({
                width: "100%",
                backgroundColor: colors.buttonPrimary,
                paddingVertical: 16,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
                shadowColor: colors.buttonPrimary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              })}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 17, fontWeight: "600" }}>
                Continue
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Step 5: What are you creating? (previously Step 4)
  if (currentStep === 5) {
    const contentTypes = [
      { id: "social", label: "Social Media Content", icon: "📱" },
      { id: "youtube", label: "YouTube Videos", icon: "🎥" },
      { id: "business", label: "Business & Sales", icon: "💼" },
      { id: "education", label: "Courses & Tutorials", icon: "🎓" },
    ];

    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Header with Progress */}
        <View
          style={{
            paddingTop: insets.top + 12,
            paddingHorizontal: 20,
            paddingBottom: 16,
          }}
        >
          {/* Close button - top right */}
          <View style={{ alignItems: "flex-end", marginBottom: 16 }}>
            <Pressable
              onPress={handleSkip}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <X size={18} color={colors.textSecondary} strokeWidth={2.5} />
            </Pressable>
          </View>

          {/* Centered Progress Indicator */}
          <View style={{ alignItems: "center" }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((step) => (
                <View
                  key={step}
                  style={{
                    width: step === currentStep ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: step <= currentStep ? colors.buttonPrimary : colors.progressBg,
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 24,
            paddingTop: 20,
            paddingBottom: Math.max(insets.bottom, 20),
          }}
        >
          {/* Title */}
          <Text
            style={{
              fontSize: 28,
              fontWeight: "700",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            What are you creating?
          </Text>

          <Text
            style={{
              fontSize: 16,
              color: colors.textSecondary,
              marginBottom: 32,
            }}
          >
            Help us personalize your experience
          </Text>

          {/* Option 1: Social Media */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedContentType("social");
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 18,
              paddingHorizontal: 18,
              borderRadius: 14,
              backgroundColor: selectedContentType === "social"
                ? (isDark ? "rgba(14, 165, 233, 0.2)" : "rgba(0, 122, 255, 0.12)")
                : (isDark ? "#1C1C1E" : "#F2F2F7"),
              borderWidth: 2,
              borderColor: selectedContentType === "social" ? colors.buttonPrimary : "transparent",
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 26, marginRight: 14 }}>📱</Text>
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.text, flex: 1 }}>
              Social Media Content
            </Text>
            {selectedContentType === "social" && (
              <CheckCircle2 size={22} color={colors.buttonPrimary} strokeWidth={2.5} />
            )}
          </Pressable>

          {/* Option 2: YouTube */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedContentType("youtube");
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 18,
              paddingHorizontal: 18,
              borderRadius: 14,
              backgroundColor: selectedContentType === "youtube"
                ? (isDark ? "rgba(14, 165, 233, 0.2)" : "rgba(0, 122, 255, 0.12)")
                : (isDark ? "#1C1C1E" : "#F2F2F7"),
              borderWidth: 2,
              borderColor: selectedContentType === "youtube" ? colors.buttonPrimary : "transparent",
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 26, marginRight: 14 }}>🎥</Text>
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.text, flex: 1 }}>
              YouTube Videos
            </Text>
            {selectedContentType === "youtube" && (
              <CheckCircle2 size={22} color={colors.buttonPrimary} strokeWidth={2.5} />
            )}
          </Pressable>

          {/* Option 3: Business */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedContentType("business");
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 18,
              paddingHorizontal: 18,
              borderRadius: 14,
              backgroundColor: selectedContentType === "business"
                ? (isDark ? "rgba(14, 165, 233, 0.2)" : "rgba(0, 122, 255, 0.12)")
                : (isDark ? "#1C1C1E" : "#F2F2F7"),
              borderWidth: 2,
              borderColor: selectedContentType === "business" ? colors.buttonPrimary : "transparent",
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 26, marginRight: 14 }}>💼</Text>
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.text, flex: 1 }}>
              Business & Sales
            </Text>
            {selectedContentType === "business" && (
              <CheckCircle2 size={22} color={colors.buttonPrimary} strokeWidth={2.5} />
            )}
          </Pressable>

          {/* Option 4: Education */}
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedContentType("education");
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 18,
              paddingHorizontal: 18,
              borderRadius: 14,
              backgroundColor: selectedContentType === "education"
                ? (isDark ? "rgba(14, 165, 233, 0.2)" : "rgba(0, 122, 255, 0.12)")
                : (isDark ? "#1C1C1E" : "#F2F2F7"),
              borderWidth: 2,
              borderColor: selectedContentType === "education" ? colors.buttonPrimary : "transparent",
              marginBottom: 24,
            }}
          >
            <Text style={{ fontSize: 26, marginRight: 14 }}>🎓</Text>
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.text, flex: 1 }}>
              Courses & Tutorials
            </Text>
            {selectedContentType === "education" && (
              <CheckCircle2 size={22} color={colors.buttonPrimary} strokeWidth={2.5} />
            )}
          </Pressable>

          {/* Spacer */}
          <View style={{ flex: 1, minHeight: 24 }} />

          {/* Continue Button */}
          <Pressable
            onPress={handleNext}
            disabled={!selectedContentType}
            style={{
              backgroundColor: selectedContentType
                ? colors.buttonPrimary
                : (isDark ? "#2C2C2E" : "#E5E5EA"),
              paddingVertical: 17,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: selectedContentType ? colors.buttonPrimary : "#000000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: selectedContentType ? 0.3 : 0.05,
              shadowRadius: 8,
              elevation: selectedContentType ? 6 : 1,
            }}
          >
            <Text
              style={{
                color: selectedContentType ? "#FFFFFF" : (isDark ? "#666666" : "#8E8E93"),
                fontSize: 17,
                fontWeight: "600",
                letterSpacing: -0.4,
              }}
            >
              {selectedContentType ? "Get Started" : "Select an option"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return null;
}
