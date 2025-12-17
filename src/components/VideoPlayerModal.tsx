import React, { useState, useRef, useEffect } from "react";
import { View, Text, Pressable, Modal, StatusBar, ActivityIndicator, TouchableWithoutFeedback } from "react-native";
import { Video, Audio, AVPlaybackStatus, ResizeMode } from "expo-av";
import { X, Play, Pause, RotateCcw, SkipForward } from "lucide-react-native";
import { usePreferencesStore } from "../state/preferences";
import Slider from "@react-native-community/slider";

interface VideoPlayerModalProps {
  visible: boolean;
  videoUri: string;
  audioUri?: string; // Optional separate audio track
  initialPosition?: number; // Initial position (0-1) to seek to
  onClose: () => void;
}

export default function VideoPlayerModal({ visible, videoUri, audioUri, initialPosition = 0, onClose }: VideoPlayerModalProps) {
  const videoRef = useRef<Video>(null);
  const audioRef = useRef<Audio.Sound | null>(null);
  const [status, setStatus] = useState<AVPlaybackStatus>();
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [isSeeking, setIsSeeking] = useState(false);
  const hideControlsTimeout = useRef<NodeJS.Timeout | null>(null);

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const isPlaying = status?.isLoaded && status.isPlaying;
  const duration = status?.isLoaded ? status.durationMillis || 0 : 0;
  const position = status?.isLoaded ? status.positionMillis || 0 : 0;

  console.log('[VideoPlayerModal] Rendered with visible:', visible, 'videoUri:', videoUri);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  // Reset hide controls timer
  const resetHideControlsTimer = () => {
    if (hideControlsTimeout.current) {
      clearTimeout(hideControlsTimeout.current);
    }
    setShowControls(true);
    if (isPlaying) {
      hideControlsTimeout.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const toggleControls = () => {
    if (showControls) {
      setShowControls(false);
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    } else {
      resetHideControlsTimer();
    }
  };

  useEffect(() => {
    if (visible) {
      setIsLoading(true);
      setShowControls(true);

      // Load separate audio if provided
      if (audioUri) {
        Audio.setAudioModeAsync({ playsInSilentModeIOS: true }).then(async () => {
          const { sound } = await Audio.Sound.createAsync(
            { uri: audioUri },
            { shouldPlay: false }
          );
          audioRef.current = sound;
        }).catch(error => {
          console.error('Error loading audio:', error);
        });
      }
    }

    return () => {
      // Cleanup audio on unmount
      if (audioRef.current) {
        audioRef.current.unloadAsync().catch(console.error);
        audioRef.current = null;
      }
    };
  }, [visible, audioUri]);

  // Reset timer when playing state changes
  useEffect(() => {
    if (isPlaying) {
      resetHideControlsTimer();
    } else {
      setShowControls(true);
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    }
  }, [isPlaying]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    };
  }, []);

  const handlePlaybackStatusUpdate = (newStatus: AVPlaybackStatus) => {
    setStatus(newStatus);
    if (newStatus.isLoaded) {
      setIsLoading(false);
      console.log('[VideoPlayerModal] Video loaded, duration:', newStatus.durationMillis);

      // Seek to initial position if set
      if (initialPosition > 0 && newStatus.durationMillis && !newStatus.positionMillis) {
        const seekPosition = initialPosition * newStatus.durationMillis;
        console.log('[VideoPlayerModal] Seeking to initial position:', seekPosition);
        videoRef.current?.setPositionAsync(seekPosition);
      }

      // Auto-replay when video ends
      if (newStatus.didJustFinish) {
        console.log('[VideoPlayerModal] Video finished, replaying');
        videoRef.current?.replayAsync();
      }
    } else {
      console.log('[VideoPlayerModal] Video error:', newStatus.error);
    }
  };

  const togglePlayPause = async () => {
    console.log('[VideoPlayerModal] Toggle play/pause, currently playing:', isPlaying);
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
        if (audioRef.current) {
          await audioRef.current.pauseAsync();
        }
      } else {
        await videoRef.current.playAsync();
        if (audioRef.current) {
          await audioRef.current.playAsync();
        }
        resetHideControlsTimer();
      }
    }
  };

  const handleReplay = async () => {
    if (videoRef.current) {
      await videoRef.current.replayAsync();
      if (audioRef.current) {
        await audioRef.current.replayAsync();
      }
      resetHideControlsTimer();
    }
  };

  const handleSkipToEnd = async () => {
    if (!videoRef.current || !duration) return;
    // Skip to 500ms before the end to see the ending
    const endPosition = Math.max(0, duration - 500);
    await videoRef.current.setPositionAsync(endPosition);
    if (audioRef.current) {
      await audioRef.current.setPositionAsync(endPosition);
    }
    resetHideControlsTimer();
  };

  const handleSeek = async (value: number) => {
    console.log('[VideoPlayerModal] Seeking to:', value, 'duration:', duration);
    if (!videoRef.current || !duration) {
      console.log('[VideoPlayerModal] Cannot seek - videoRef or duration missing');
      return;
    }
    const seekPosition = value * duration;
    console.log('[VideoPlayerModal] Seek position (ms):', seekPosition);
    await videoRef.current.setPositionAsync(seekPosition);
    if (audioRef.current) {
      await audioRef.current.setPositionAsync(seekPosition);
    }
  };

  const handleSlidingStart = () => {
    console.log('[VideoPlayerModal] Slider sliding started');
    setIsSeeking(true);
    setShowControls(true);
    if (hideControlsTimeout.current) {
      clearTimeout(hideControlsTimeout.current);
    }
  };

  const handleSlidingComplete = async (value: number) => {
    console.log('[VideoPlayerModal] Slider sliding complete at value:', value);
    await handleSeek(value);
    setIsSeeking(false);
    resetHideControlsTimer();
  };

  const handleClose = async () => {
    if (videoRef.current) {
      await videoRef.current.stopAsync();
      await videoRef.current.unloadAsync();
    }
    if (audioRef.current) {
      await audioRef.current.stopAsync();
      await audioRef.current.unloadAsync();
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <StatusBar hidden />
      <View className="flex-1 bg-black">
        {/* Tap area for toggling controls */}
        <TouchableWithoutFeedback onPress={toggleControls}>
          <View className="flex-1">
            {/* Video Player */}
            <Video
              ref={videoRef}
              source={{ uri: videoUri }}
              style={{ width: "100%", height: "100%" }}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={true}
              isLooping={false}
              isMuted={!!audioUri} // Mute video if separate audio provided
              onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            />

            {/* Loading Indicator */}
            {isLoading && (
              <View className="absolute inset-0 items-center justify-center" style={{ zIndex: 5 }} pointerEvents="none">
                <ActivityIndicator size="large" color="#FFFFFF" />
              </View>
            )}
          </View>
        </TouchableWithoutFeedback>

        {/* Close Button - ALWAYS VISIBLE - Top Right */}
        <View className="absolute top-12 right-4" style={{ zIndex: 100 }} pointerEvents="box-none">
          <Pressable
            onPress={handleClose}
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

        {/* Controls - Conditionally visible */}
        {showControls && !isLoading && (
          <View
            className="absolute bottom-8 left-0 right-0 px-6"
            style={{ zIndex: 100 }}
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
                onValueChange={(value) => {
                  // Provide immediate visual feedback during sliding
                  if (isSeeking && videoRef.current && duration) {
                    const seekPosition = value * duration;
                    videoRef.current.setPositionAsync(seekPosition);
                  }
                }}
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
                onPress={togglePlayPause}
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
    </Modal>
  );
}
