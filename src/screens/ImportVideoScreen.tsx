import React, { useState } from "react";
import { View, Text, Pressable, Alert, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { ChevronLeft, Upload, Video as VideoIcon } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import * as VideoThumbnails from "expo-video-thumbnails";
import { Video, ResizeMode } from "expo-av";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { LiquidGlassTheme } from "../theme/liquidGlass";
import { LinearGradient } from "expo-linear-gradient";

export default function ImportVideoScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";
  const addRecording = useLibraryStore((s) => s.addRecording);
  const updateRecordingThumbnail = useLibraryStore((s) => s.updateRecordingThumbnail);
  const upsertScript = useLibraryStore((s) => s.upsertScript);

  const [selectedVideoUri, setSelectedVideoUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBg = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.03)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;
  const headerBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";
  const buttonBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";

  const handlePickVideo = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Request media library permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Media library permission is required to import videos.");
        return;
      }

      // Launch video picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const videoAsset = result.assets[0];
        setSelectedVideoUri(videoAsset.uri);
      }
    } catch (error) {
      console.error("Error picking video:", error);
      Alert.alert("Error", "Failed to pick video. Please try again.");
    }
  };

  const handleSaveVideo = async () => {
    if (!selectedVideoUri) return;

    try {
      setIsProcessing(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      // Get video info
      const videoInfo = await FileSystem.getInfoAsync(selectedVideoUri);
      if (!videoInfo.exists) {
        throw new Error("Video file not found");
      }

      // Copy video to app's document directory in videos folder
      const videosDir = `${FileSystem.documentDirectory}videos/`;

      // Create videos directory if it doesn't exist
      await FileSystem.makeDirectoryAsync(videosDir, { intermediates: true }).catch(() => {
        // Directory may already exist
      });

      const fileName = `imported_video_${Date.now()}.mp4`;
      const newPath = `${videosDir}${fileName}`;

      console.log('Copying imported video to permanent storage:', newPath);

      await FileSystem.copyAsync({
        from: selectedVideoUri,
        to: newPath,
      });

      console.log('Video copied successfully to:', newPath);

      // Generate thumbnail
      let thumbnailUri: string | undefined;
      let recordingId: string | undefined;
      try {
        console.log("[ImportVideoScreen] Attempting to generate thumbnail from:", newPath);
        const { uri } = await VideoThumbnails.getThumbnailAsync(newPath, {
          time: 0,
        });
        thumbnailUri = uri;
        console.log("[ImportVideoScreen] Thumbnail generated successfully:", thumbnailUri);
      } catch (error) {
        console.error("[ImportVideoScreen] Error generating thumbnail:", error);
      }

      // Create a script entry for the imported video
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

      const scriptId = upsertScript(emptyScript, {
        readingSpeed: 120,
        tone: "neutral",
        title: `Imported Video ${new Date().toLocaleDateString()}`,
      });

      // Add recording entry
      recordingId = addRecording({
        scriptId,
        uri: newPath,
        createdAt: Date.now(),
        durationMs: 0, // Will be updated when video metadata is available
        sizeBytes: videoInfo.size,
        isVideo: true,
        thumbnailUri,
      });

      // If thumbnail generation failed, try again asynchronously
      if (!thumbnailUri && recordingId) {
        console.log("[ImportVideoScreen] Attempting async thumbnail generation for recording:", recordingId);
        setTimeout(async () => {
          try {
            const { uri: asyncThumbnailUri } = await VideoThumbnails.getThumbnailAsync(newPath, {
              time: 0,
            });
            console.log("[ImportVideoScreen] Async thumbnail generated:", asyncThumbnailUri);
            updateRecordingThumbnail(recordingId, asyncThumbnailUri);
          } catch (asyncError) {
            console.error("[ImportVideoScreen] Async thumbnail generation also failed:", asyncError);
          }
        }, 500); // Small delay to ensure file is fully written
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Success",
        "Video imported successfully! You can now add captions to it.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error("Error saving video:", error);
      Alert.alert("Error", "Failed to save video. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header */}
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
          <View className="flex-row items-center">
            {/* Back Button */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.goBack();
              }}
              className="w-10 h-10 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: buttonBg }}
            >
              <ChevronLeft size={20} color={textPrimary} strokeWidth={2} />
            </Pressable>

            {/* Title */}
            <Text
              className="font-semibold flex-1"
              style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
            >
              Import Video
            </Text>
          </View>
        </View>
      </BlurView>

      {/* Content */}
      <View className="flex-1 px-6 justify-center" style={{ paddingBottom: insets.bottom + 80 }}>
        {selectedVideoUri ? (
          <View>
            {/* Video Preview */}
            <View
              className="rounded-3xl overflow-hidden mb-6"
              style={{
                aspectRatio: 9 / 16,
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor: cardBorder,
              }}
            >
              <Video
                source={{ uri: selectedVideoUri }}
                style={{ flex: 1 }}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
              />
            </View>

            {/* Action Buttons */}
            <View style={{ gap: 12 }}>
              {/* Save Button */}
              <Pressable
                onPress={handleSaveVideo}
                disabled={isProcessing}
                style={{ opacity: isProcessing ? 0.5 : 1 }}
              >
                <LinearGradient
                  colors={["#FF9800", "#F57C00"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    borderRadius: 20,
                    padding: 18,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {isProcessing ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text
                      className="font-semibold"
                      style={{
                        fontSize: LiquidGlassTheme.typography.sizes.lg,
                        color: "#FFFFFF",
                      }}
                    >
                      Save Video
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>

              {/* Choose Different Video Button */}
              <Pressable onPress={handlePickVideo} disabled={isProcessing}>
                <View
                  className="rounded-2xl py-4 items-center"
                  style={{
                    backgroundColor: cardBg,
                    borderWidth: 1,
                    borderColor: cardBorder,
                  }}
                >
                  <Text
                    className="font-medium"
                    style={{
                      fontSize: LiquidGlassTheme.typography.sizes.md,
                      color: textPrimary,
                    }}
                  >
                    Choose Different Video
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        ) : (
          // Empty State - Pick Video
          <View className="items-center">
            <View
              className="w-32 h-32 rounded-full items-center justify-center mb-6"
              style={{
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor: cardBorder,
              }}
            >
              <VideoIcon size={48} color={textSecondary} strokeWidth={2} />
            </View>

            <Text
              className="font-semibold mb-2 text-center"
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.xl,
                color: textPrimary,
              }}
            >
              Import Video
            </Text>

            <Text
              className="mb-8 text-center px-8"
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.md,
                color: textSecondary,
              }}
            >
              Choose a video from your library to add captions
            </Text>

            {/* Pick Video Button */}
            <Pressable onPress={handlePickVideo} style={{ width: "100%" }}>
              <LinearGradient
                colors={["#007AFF", "#0051D5"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 20,
                  padding: 18,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                }}
              >
                <Upload size={24} color="#FFFFFF" strokeWidth={2} />
                <Text
                  className="font-semibold"
                  style={{
                    fontSize: LiquidGlassTheme.typography.sizes.lg,
                    color: "#FFFFFF",
                  }}
                >
                  Choose Video
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
