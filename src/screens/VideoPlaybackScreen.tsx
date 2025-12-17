import React, { useState, useRef, useEffect } from "react";
import { View, Text, Pressable, ActivityIndicator, TouchableWithoutFeedback } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePreferencesStore } from "../state/preferences";
import { Video, Audio, ResizeMode, AVPlaybackStatus } from "expo-av";
import { X, Play, Pause, RotateCcw, Download, SkipForward } from "lucide-react-native";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import Slider from "@react-native-community/slider";

interface VideoPlaybackScreenProps {
  route: any;
  navigation: any;
}

export default function VideoPlaybackScreen({
  route,
  navigation,
}: VideoPlaybackScreenProps) {
  const insets = useSafeAreaInsets();
  const { videoUri, audioUri, scriptId } = route.params || {};

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const videoRef = useRef<Video>(null);
  const audioRef = useRef<Audio.Sound | null>(null);
  const [status, setStatus] = useState<AVPlaybackStatus>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const hideControlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const bgColor = isDark ? "#000000" : "#F2F2F7";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";

  const isPlaying = status?.isLoaded && status.isPlaying;
  const duration = status?.isLoaded ? status.durationMillis || 0 : 0;
  const position = status?.isLoaded ? status.positionMillis || 0 : 0;

  // Format time in MM:SS
  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Auto-hide controls after 3 seconds
  const resetHideControlsTimer = () => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    setShowControls(true);
    if (isPlaying) {
      hideControlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const toggleControls = () => {
    if (showControls) {
      setShowControls(false);
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    } else {
      resetHideControlsTimer();
    }
  };

  const handlePlayPause = async () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      await videoRef.current.pauseAsync();
      // Pause audio in sync
      if (audioRef.current) {
        await audioRef.current.pauseAsync();
      }
    } else {
      await videoRef.current.playAsync();
      // Play audio in sync
      if (audioRef.current && audioLoaded) {
        await audioRef.current.playAsync();
      }
      resetHideControlsTimer();
    }
  };

  const handleReplay = async () => {
    if (!videoRef.current) return;
    await videoRef.current.replayAsync();
    // Replay audio in sync
    if (audioRef.current && audioLoaded) {
      await audioRef.current.setPositionAsync(0);
      await audioRef.current.playAsync();
    }
    resetHideControlsTimer();
  };

  const handleSkipToEnd = async () => {
    if (!videoRef.current || !duration) return;
    // Skip to 500ms before the end to see the ending
    const endPosition = Math.max(0, duration - 500);
    await videoRef.current.setPositionAsync(endPosition);
    // Sync audio position
    if (audioRef.current && audioLoaded) {
      await audioRef.current.setPositionAsync(endPosition);
    }
    resetHideControlsTimer();
  };

  const handleSeek = async (value: number) => {
    if (!videoRef.current || !duration) return;
    const seekPosition = value * duration;
    await videoRef.current.setPositionAsync(seekPosition);
    // Sync audio position
    if (audioRef.current && audioLoaded) {
      await audioRef.current.setPositionAsync(seekPosition);
    }
  };

  const handleSlidingStart = () => {
    setIsSeeking(true);
    setShowControls(true);
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
  };

  const handleSlidingComplete = async (value: number) => {
    await handleSeek(value);
    setIsSeeking(false);
    resetHideControlsTimer();
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const { status } = await MediaLibrary.requestPermissionsAsync();

      if (status !== "granted") {
        alert("Permission to access media library is required!");
        return;
      }

      // Save video to media library
      if (videoUri) {
        const asset = await MediaLibrary.createAssetAsync(videoUri);
        await MediaLibrary.createAlbumAsync("Vibecode", asset, false);
      }

      alert("Video saved to your library!");
    } catch (error) {
      console.error("Error saving video:", error);
      alert("Failed to save video");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // Load audio if available
    const loadAudio = async () => {
      if (audioUri) {
        try {
          console.log('[VideoPlayback] Loading audio from:', audioUri);
          const { sound } = await Audio.Sound.createAsync(
            { uri: audioUri },
            { shouldPlay: false }
          );
          audioRef.current = sound;
          setAudioLoaded(true);
          console.log('[VideoPlayback] Audio loaded successfully');
        } catch (error) {
          console.error('[VideoPlayback] Error loading audio:', error);
        }
      }
    };

    loadAudio();

    // Auto-play when screen loads
    if (videoRef.current) {
      videoRef.current.playAsync();
      resetHideControlsTimer();
    }

    // Cleanup timeout and audio on unmount
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
      // Unload audio
      if (audioRef.current) {
        audioRef.current.unloadAsync();
        audioRef.current = null;
      }
    };
  }, [audioUri]);

  // Reset timer when playing state changes
  useEffect(() => {
    if (isPlaying) {
      resetHideControlsTimer();
      // Sync audio playback with video
      if (audioRef.current && audioLoaded) {
        audioRef.current.playAsync();
      }
    } else {
      setShowControls(true);
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
      // Pause audio when video pauses
      if (audioRef.current) {
        audioRef.current.pauseAsync();
      }
    }
  }, [isPlaying, audioLoaded]);

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: "#000000" }}
    >
      {/* Close Button - Top Right */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 16,
          right: 20,
          zIndex: 100,
        }}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={() => {
            console.log('[VideoPlayback] Close pressed, scriptId:', scriptId);
            // Navigate back to Takes screen with the scriptId if available
            if (scriptId) {
              // Use reset to ensure clean navigation to Takes screen
              navigation.reset({
                index: 1,
                routes: [
                  { name: 'ProjectsList' },
                  { name: 'Takes', params: { projectId: scriptId } },
                ],
              });
            } else {
              // Fallback to Projects list if no scriptId
              navigation.navigate('ProjectsList');
            }
          }}
          className="w-12 h-12 rounded-full items-center justify-center"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
          }}
        >
          <X size={26} color="#000000" strokeWidth={2.5} />
        </Pressable>
      </View>

      {/* Save Button - Top Left */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 16,
          left: 20,
          zIndex: 100,
        }}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          className="w-12 h-12 items-center justify-center rounded-full"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
          }}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#000000" />
          ) : (
            <Download size={26} color="#000000" strokeWidth={2.5} />
          )}
        </Pressable>
      </View>

      {/* Full Screen Video Player */}
      <TouchableWithoutFeedback onPress={toggleControls}>
        <View className="flex-1">
          {videoUri ? (
            <View className="w-full h-full">
              <Video
                ref={videoRef}
                source={{ uri: videoUri }}
                style={{ width: "100%", height: "100%" }}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={false}
                isLooping={false}
                isMuted={true} // Mute video to only play ElevenLabs audio
                onPlaybackStatusUpdate={setStatus}
                onLoadStart={() => setIsLoading(true)}
                onLoad={() => setIsLoading(false)}
              />
              {isLoading && (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                  }}
                >
                  <ActivityIndicator size="large" color="#FFFFFF" />
                </View>
              )}
            </View>
          ) : (
            <View className="w-full h-full items-center justify-center" style={{ backgroundColor: "#000000" }}>
              <Text style={{ color: "#FFFFFF" }}>No video available</Text>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>

      {/* Controls - Bottom Center (conditionally visible) */}
      {showControls && (
        <View
          style={{
            position: 'absolute',
            bottom: insets.bottom + 20,
            left: 0,
            right: 0,
            paddingHorizontal: 20,
            zIndex: 100,
          }}
          pointerEvents="box-none"
        >
          {/* Slider and Time Display */}
          <View className="mb-6" pointerEvents="auto">
            {/* Time Display */}
            <View className="flex-row justify-between items-center mb-2 px-1">
              <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "500" }}>
                {formatTime(position)}
              </Text>
              <Text style={{ color: "rgba(255, 255, 255, 0.7)", fontSize: 13, fontWeight: "500" }}>
                {formatTime(duration)}
              </Text>
            </View>

            {/* Slider */}
            <Slider
              style={{ width: "100%", height: 40 }}
              minimumValue={0}
              maximumValue={1}
              value={duration > 0 ? position / duration : 0}
              onSlidingStart={handleSlidingStart}
              onSlidingComplete={handleSlidingComplete}
              minimumTrackTintColor="#FFFFFF"
              maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
              thumbTintColor="#FFFFFF"
            />
          </View>

          {/* Control Buttons */}
          <View className="flex-row items-center justify-center" style={{ gap: 16 }} pointerEvents="auto">
            {/* Replay Button */}
            <Pressable
              onPress={handleReplay}
              className="w-14 h-14 items-center justify-center rounded-full"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}
            >
              <RotateCcw size={26} color="#000000" strokeWidth={2} />
            </Pressable>

            {/* Play/Pause Button (larger) */}
            <Pressable
              onPress={handlePlayPause}
              className="w-20 h-20 items-center justify-center rounded-full"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}
            >
              {isPlaying ? (
                <Pause size={36} color="#000000" strokeWidth={2} fill="#000000" />
              ) : (
                <Play size={36} color="#000000" strokeWidth={2} fill="#000000" />
              )}
            </Pressable>

            {/* Skip to End Button */}
            <Pressable
              onPress={handleSkipToEnd}
              className="w-14 h-14 items-center justify-center rounded-full"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}
            >
              <SkipForward size={26} color="#000000" strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
