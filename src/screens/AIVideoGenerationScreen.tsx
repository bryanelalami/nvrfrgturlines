import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePreferencesStore } from "../state/preferences";
import { useVideoGenerationStore } from "../state/videoGeneration";
import { Sparkles, Volume2, Zap, Check, X } from "lucide-react-native";
import { BlurView } from "expo-blur";

interface AIVideoGenerationScreenProps {
  route: any;
  navigation: any;
}

export default function AIVideoGenerationScreen({
  route,
  navigation,
}: AIVideoGenerationScreenProps) {
  const insets = useSafeAreaInsets();
  const { prompt, voiceId, scriptText, avatarName, voiceName, scriptId, scriptLanguage = "en" } = route.params || {};

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const addJob = useVideoGenerationStore((s) => s.addJob);
  const jobs = useVideoGenerationStore((s) => s.jobs);

  const [jobId, setJobId] = useState<string | null>(null);
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  const job = jobId ? jobs[jobId] : null;
  const stage = job?.stage || "Initializing...";
  const progress = job?.progress || 0;
  const error = job?.error || null;
  const status = job?.status || 'generating';

  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)";
  const cardBg = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.03)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const accentColor = "#007AFF";
  const blurTint = isDark ? "dark" : "light" as const;

  useEffect(() => {
    console.log('=== AIVideoGenerationScreen: Starting Generation ===');
    console.log('Route Params:', {
      prompt: prompt?.substring(0, 100),
      voiceId,
      scriptText,
      avatarName,
      voiceName,
      scriptId,
      scriptLanguage,
    });
    console.log('===================================================');

    // Start background generation
    const id = addJob({
      prompt: prompt || scriptText,
      voiceId,
      scriptText,
      avatarName,
      voiceName,
      scriptId,
      scriptLanguage,
      size: "720x1280", // Portrait mode (9:16)
      seconds: 8,
    });
    setJobId(id);

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // Monitor job completion
  useEffect(() => {
    if (job && status === 'completed' && job.result) {
      // Navigate to video playback screen
      navigation.replace("VideoPlayback", {
        videoUri: job.result.videoUri,
        audioUri: job.result.audioUri,
        scriptId: scriptId,
      });
    }
  }, [status, job?.result]);

  const handleExit = () => {
    // Navigate back to Projects screen (root of ProjectsStack)
    navigation.navigate('ProjectsList');
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const stages = [
    { icon: Volume2, label: "Generating narration", completed: progress >= 20 },
    { icon: Zap, label: "Processing with AI", completed: progress >= 70 },
    { icon: Sparkles, label: "Merging audio & video", completed: progress >= 90 },
  ];

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: bgColor }}
    >
      {/* Exit Button - Top Right */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 16,
          right: 20,
          zIndex: 1000,
        }}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={handleExit}
          className="w-10 h-10 rounded-full items-center justify-center"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            borderWidth: 1,
            borderColor: "rgba(0, 0, 0, 0.1)",
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
          }}
        >
          <X size={20} color={textPrimary} strokeWidth={2} />
        </Pressable>
      </View>

      {error ? (
        <View className="flex-1 justify-center items-center px-8" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <View
            className="w-20 h-20 rounded-full items-center justify-center mb-6"
            style={{ backgroundColor: "rgba(255, 59, 48, 0.15)" }}
          >
            <Text style={{ fontSize: 40 }}>✕</Text>
          </View>
          <Text className="text-2xl font-semibold mb-3 text-center" style={{ color: textPrimary }}>
            Unable to Create Video
          </Text>
          <Text className="text-center mb-8 leading-6" style={{ color: textSecondary, fontSize: 17 }}>
            {error}
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            className="px-8 py-4 rounded-full"
            style={{ backgroundColor: accentColor }}
          >
            <Text className="font-semibold" style={{ color: "#FFFFFF", fontSize: 17 }}>
              Go Back
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="flex-1 justify-center items-center px-8" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
          {/* Animated Icon */}
          <Animated.View
            className="mb-12 items-center justify-center"
            style={{
              width: 100,
              height: 100,
              transform: [{ scale: pulseAnim }, { rotate: spin }],
            }}
          >
            <View
              className="w-24 h-24 rounded-full items-center justify-center"
              style={{
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor: cardBorder,
              }}
            >
              <Sparkles size={40} color={accentColor} strokeWidth={1.5} />
            </View>
          </Animated.View>

          {/* Title */}
          <Text className="text-3xl font-semibold mb-3 text-center tracking-tight" style={{ color: textPrimary }}>
            Creating Your Video
          </Text>

          {/* Subtitle */}
          {avatarName && voiceName && (
            <Text className="text-center mb-12 leading-6" style={{ color: textSecondary, fontSize: 17 }}>
              {avatarName} · {voiceName}
            </Text>
          )}

          {/* Progress Section */}
          <View className="w-full max-w-sm mb-12">
            {/* Progress Bar */}
            <View
              className="h-1 rounded-full overflow-hidden mb-4"
              style={{ backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)" }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${progress}%`,
                  backgroundColor: accentColor,
                  borderRadius: 999,
                }}
              />
            </View>

            {/* Current Stage Text */}
            <Text className="text-center font-medium" style={{ color: textSecondary, fontSize: 15 }}>
              {stage}
            </Text>
          </View>

          {/* Stages List */}
          <View className="w-full max-w-sm" style={{ gap: 16 }}>
            {stages.map((stageItem, index) => {
              const Icon = stageItem.icon;
              const isCompleted = stageItem.completed;

              return (
                <View key={index} className="flex-row items-center" style={{ gap: 14 }}>
                  <View
                    className="w-9 h-9 rounded-full items-center justify-center"
                    style={{
                      backgroundColor: isCompleted
                        ? accentColor
                        : cardBg,
                      borderWidth: isCompleted ? 0 : 1,
                      borderColor: cardBorder,
                    }}
                  >
                    {isCompleted ? (
                      <Check
                        size={18}
                        color="#FFFFFF"
                        strokeWidth={3}
                      />
                    ) : (
                      <Icon
                        size={16}
                        color={textSecondary}
                        strokeWidth={2}
                      />
                    )}
                  </View>
                  <Text
                    className="flex-1"
                    style={{
                      color: isCompleted ? textPrimary : textSecondary,
                      fontSize: 17,
                      fontWeight: isCompleted ? "500" : "400",
                    }}
                  >
                    {stageItem.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Exit Hint */}
          <View className="w-full max-w-sm mt-12">
            <Text className="text-center leading-6" style={{ color: textSecondary, fontSize: 15 }}>
              You can exit this screen and we'll notify you when your video is ready
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
