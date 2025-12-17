import React, { useEffect, useRef, useState, useCallback } from "react";
import { View, Text, Pressable, Animated, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Camera, useCameraDevice, useCameraPermission, useMicrophonePermission } from "react-native-vision-camera";
import { Audio } from "expo-av";
import Slider from "@react-native-community/slider";
import * as VideoThumbnails from "expo-video-thumbnails";
import * as FileSystem from "expo-file-system";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Reanimated, { useSharedValue, useAnimatedProps, runOnJS } from "react-native-reanimated";
import { OutputScript, LyricCueProcessor } from "../services/lyricCueProcessor";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { useNotificationsStore } from "../state/notifications";
import TeleprompterSettingsScreen, { defaultSettings, TeleprompterSettings } from "./TeleprompterSettingsScreen";
import {
  Maximize2, Type, Gauge, PlayCircle, Sparkles, Minus, Plus, X, Settings,
  Edit, RefreshCw, ChevronLeft, SkipBack, Play, SkipForward, User,
  MoreVertical, RotateCcw, Zap, ZapOff, Focus, Sun, Moon
} from "lucide-react-native";
import * as Haptics from "expo-haptics";

interface RecordScreenProps {
  script?: OutputScript;
  scriptId?: string;
  onBack?: () => void;
  navigation?: any;
}

type ActiveControl = "fontsize" | "speed" | "startpoint" | "effects" | "exposure" | null;

// Create animated Camera component
Reanimated.addWhitelistedNativeProps({ zoom: true, exposure: true });
const ReanimatedCamera = Reanimated.createAnimatedComponent(Camera);

export default function RecordScreen({ script, scriptId, onBack, navigation }: RecordScreenProps) {
  const insets = useSafeAreaInsets();
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";
  const [showSavedNotification, setShowSavedNotification] = useState(false);
  const notificationOpacity = useRef(new Animated.Value(0)).current;

  // Camera permissions
  const { hasPermission: hasCameraPermission, requestPermission: requestCameraPermission } = useCameraPermission();
  const { hasPermission: hasMicrophonePermission, requestPermission: requestMicrophonePermission } = useMicrophonePermission();

  // Camera device
  const [cameraPosition, setCameraPosition] = useState<"front" | "back">("front");
  const device = useCameraDevice(cameraPosition);
  const cameraRef = useRef<Camera>(null);

  // Camera controls
  const zoom = useSharedValue(1);
  const exposure = useSharedValue(0);
  const [flash, setFlash] = useState<"off" | "on">("off");
  const [torch, setTorch] = useState<"off" | "on">("off");

  // Control states
  const [activeControl, setActiveControl] = useState<ActiveControl>(null);
  const [fontSize, setFontSize] = useState(1); // 0.5 to 2 for font size
  const [speed, setSpeed] = useState(100); // Speed in WPM (words per minute) - default 100 WPM
  const [startPoint, setStartPoint] = useState(0); // 0 to 1 (percentage through script)
  const [exposureValue, setExposureValue] = useState(0); // -2 to 2
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<TeleprompterSettings>(defaultSettings);

  // Edit mode state
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [editedScriptText, setEditedScriptText] = useState("");

  // Recording state
  const addRecording = useLibraryStore((s) => s.addRecording);
  const upsertScript = useLibraryStore((s) => s.upsertScript);
  const setActiveScript = useLibraryStore((s) => s.setActiveScript);
  const updateScriptThumbnail = useLibraryStore((s) => s.updateScriptThumbnail);
  const addNotification = useNotificationsStore((s) => s.addNotification);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recMs, setRecMs] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>(scriptId);

  // Teleprompter word highlighting state
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const audioRecordingRef = useRef<Audio.Recording | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const wordRefs = useRef<Map<number, any>>(new Map());

  // Speech detection state
  const lastSpeechTime = useRef<number>(0);
  const lastWordTime = useRef<number>(0);
  const consecutiveSilenceCount = useRef<number>(0);
  const averageSpeechLevel = useRef<number>(-60);
  const speedRef = useRef<number>(speed);

  // Text container size and position state
  const [containerSize, setContainerSize] = useState({ width: 80, height: 45 });
  const [isResizing, setIsResizing] = useState(false);
  const containerPositionX = useSharedValue(0);
  const containerPositionY = useSharedValue(0);
  const [manualScrollEnabled, setManualScrollEnabled] = useState(false);

  // Empty script for no-script recording - memoized to prevent infinite loops
  const defaultScript: OutputScript = React.useMemo(() => ({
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
  }), []);

  const currentScript = script || defaultScript;

  // Reset camera ready state when component mounts
  useEffect(() => {
    setIsCameraReady(false);
    return () => {
      // Cleanup on unmount
      setIsCameraReady(false);
    };
  }, []);

  // Parse script into words on mount or when script/startPoint changes
  useEffect(() => {
    const scriptToUse = script || defaultScript;

    if (!scriptToUse.script.length) {
      setWords([]);
      return;
    }

    const totalLines = scriptToUse.script.length;
    const startIndex = Math.floor(startPoint * totalLines);
    const lines = scriptToUse.script.slice(startIndex).map((line) => line.text);
    const displayText = lines.join(" ");
    const parsedWords = displayText.split(/\s+/).filter(w => w.length > 0);

    setWords(parsedWords);
    setCurrentWordIndex(0);
  }, [script, defaultScript, startPoint]);

  // Update speed ref whenever speed changes
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // Handle tap to focus
  const handleFocus = useCallback(async (point: { x: number; y: number }) => {
    try {
      await cameraRef.current?.focus(point);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error("Focus error:", error);
    }
  }, []);

  // Animated props for camera
  const animatedProps = useAnimatedProps(() => ({
    zoom: zoom.value,
    exposure: exposure.value,
  }), []);

  // Pinch to zoom gesture
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const newZoom = Math.max(1, Math.min(e.scale, device?.maxZoom || 16));
      zoom.value = newZoom;
    });

  // Tap to focus gesture
  const tapGesture = Gesture.Tap()
    .onEnd((e) => {
      if (device?.supportsFocus && cameraRef.current) {
        runOnJS(handleFocus)({ x: e.x, y: e.y });
      }
    });

  // Pan gesture for dragging text container (only when not recording)
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (!isRecording) {
        containerPositionX.value = e.translationX;
        containerPositionY.value = e.translationY;
      }
    });

  const startRec = async () => {
    // Request permissions if needed
    if (!hasCameraPermission) {
      const result = await requestCameraPermission();
      if (!result) return;
    }
    if (!hasMicrophonePermission) {
      const result = await requestMicrophonePermission();
      if (!result) return;
    }

    // Ensure camera is ready and mounted
    if (!cameraRef.current || !device || !isCameraReady) {
      console.log('Camera not ready yet. Camera ref:', !!cameraRef.current, 'Device:', !!device, 'Ready:', isCameraReady);
      return;
    }

    // Reset text container position to prevent dragging during recording
    containerPositionX.value = 0;
    containerPositionY.value = 0;

    // Start countdown first
    setCountdown(3);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(2);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(1);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(null);

    setIsRecording(true);
    setIsPaused(false);
    setRecMs(0);
    setCurrentWordIndex(0);

    // Start audio recording for voice detection (if we have a script)
    if (currentScript.script.length > 0) {
      try {
        if (audioRecordingRef.current) {
          try {
            await audioRecordingRef.current.stopAndUnloadAsync();
          } catch (e) {
            console.log("Cleanup of old recording:", e);
          }
          audioRecordingRef.current = null;
        }

        await Audio.requestPermissionsAsync();
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY,
          (status: any) => {
            if (status.isRecording && status.metering !== undefined) {
              const metering = status.metering;
              const now = Date.now();

              averageSpeechLevel.current = averageSpeechLevel.current * 0.95 + metering * 0.05;
              const adaptiveThreshold = Math.max(-50, averageSpeechLevel.current - 10);
              const isSpeaking = metering > adaptiveThreshold;

              if (isSpeaking) {
                lastSpeechTime.current = now;
                consecutiveSilenceCount.current = 0;

                // Word progression based on WPM from speedRef
                const effectiveWPM = speedRef.current; // Direct WPM value
                const msPerWord = (60000 / effectiveWPM);
                const timeSinceLastWord = now - lastWordTime.current;

                // Threshold for word advancement
                if (timeSinceLastWord >= msPerWord * 0.8) {
                  setCurrentWordIndex(prev => {
                    const nextIndex = Math.min(prev + 1, words.length - 1);
                    if (nextIndex !== prev) {
                      lastWordTime.current = now;
                    }
                    return nextIndex;
                  });
                }
              } else {
                consecutiveSilenceCount.current++;
              }
            }
          },
          100
        );
        audioRecordingRef.current = recording;
        lastSpeechTime.current = Date.now();
        lastWordTime.current = Date.now();
      } catch (error) {
        console.error("Failed to start audio monitoring:", error);
      }
    }

    // Start video recording
    try {
      await cameraRef.current.startRecording({
        flash: flash,
        onRecordingFinished: async (video) => {
          await handleRecordingFinished(video);
        },
        onRecordingError: (error) => {
          console.error("Recording error:", error);
          setIsRecording(false);
          setIsPaused(false);
        },
      });
    } catch (error) {
      console.error("Failed to start recording:", error);
      setIsRecording(false);
    }
  };

  const pauseRec = async () => {
    if (!cameraRef.current || !isRecording) return;

    try {
      await cameraRef.current.pauseRecording();
      setIsPaused(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error("Failed to pause recording:", error);
    }
  };

  const resumeRec = async () => {
    if (!cameraRef.current || !isRecording) return;

    try {
      await cameraRef.current.resumeRecording();
      setIsPaused(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error("Failed to resume recording:", error);
    }
  };

  const stopRec = async () => {
    // Reset speech detection state
    consecutiveSilenceCount.current = 0;
    lastSpeechTime.current = 0;
    lastWordTime.current = 0;
    averageSpeechLevel.current = -60;

    // Stop audio monitoring
    if (audioRecordingRef.current) {
      try {
        const recording = audioRecordingRef.current;
        audioRecordingRef.current = null;

        await recording.stopAndUnloadAsync();

        try {
          await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            playsInSilentModeIOS: false,
          });
        } catch (e) {
          console.log("Reset audio mode on stop:", e);
        }
      } catch (error) {
        console.error("Failed to stop audio recording:", error);
      }
    }

    if (cameraRef.current && isRecording) {
      try {
        await cameraRef.current.stopRecording();
      } catch (error) {
        console.error("Failed to stop recording:", error);
      }
    }
  };

  const handleRecordingFinished = async (video: any) => {
    let id = scriptId;
    if (!id) {
      // Create a project even if there's no script
      if (currentScript.script.length > 0) {
        id = upsertScript(currentScript, {
          readingSpeed: 140,
          tone: currentScript.mood.label,
          title: currentScript.script[0]?.text
        });
      } else {
        // Create an empty project for no-script recordings
        const timestamp = new Date().toLocaleString();
        id = upsertScript(defaultScript, {
          readingSpeed: 140,
          tone: "motivational",
          title: `Recording ${timestamp}`
        });
      }
      setActiveScript(id);
      setCurrentProjectId(id);
    }

    // Copy video to permanent location
    // The camera saves videos to a temporary cache directory that iOS can clean up
    // We need to copy it to a permanent location
    let permanentVideoUri = video.path;
    try {
      const timestamp = Date.now();
      const videosDir = `${FileSystem.documentDirectory}videos/`;

      // Create videos directory if it doesn't exist
      await FileSystem.makeDirectoryAsync(videosDir, { intermediates: true }).catch(() => {
        // Directory may already exist
      });

      const permanentPath = `${videosDir}recording_${timestamp}.mov`;

      console.log('Copying video from cache to permanent storage:', permanentPath);

      await FileSystem.copyAsync({
        from: video.path,
        to: permanentPath,
      });

      permanentVideoUri = permanentPath;
      console.log('Video copied successfully to:', permanentPath);
    } catch (error) {
      console.error('Failed to copy video to permanent storage:', error);
      // Continue with original path as fallback, but log the error
    }

    // Generate thumbnail from video
    let thumbnailUri: string | undefined;
    try {
      const { uri } = await VideoThumbnails.getThumbnailAsync(permanentVideoUri, {
        time: 1000,
      });
      thumbnailUri = uri;

      if (id) {
        updateScriptThumbnail(id, uri);
      }
    } catch (error) {
      console.error("Failed to generate thumbnail:", error);
    }

    addRecording({
      scriptId: id || "unknown",
      uri: permanentVideoUri,
      createdAt: Date.now(),
      durationMs: recMs,
      sizeBytes: 0,
      isVideo: true,
      thumbnailUri,
    });
    setIsRecording(false);
    setIsPaused(false);

    // Add notification for completed recording
    addNotification({
      type: 'video_complete',
      title: 'Recording Complete',
      message: `Your video has been recorded successfully (${Math.floor(recMs / 1000)}s).`,
      metadata: { scriptId: id, recordingUri: permanentVideoUri }
    });

    // Navigate to Takes view
    if (navigation && id) {
      navigation.navigate("Takes", { projectId: id });
    }
  };

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const start = Date.now();
    const id = setInterval(() => setRecMs(Date.now() - start), 100);
    return () => clearInterval(id);
  }, [isRecording, isPaused]);

  // Smooth auto-scroll effect - only when not manually scrolling
  useEffect(() => {
    if (!isRecording || currentWordIndex >= words.length || manualScrollEnabled) return;

    const wordElement = wordRefs.current.get(currentWordIndex);
    if (!wordElement || !scrollViewRef.current) return;

    // Debounce to prevent too frequent scrolling
    const scrollTimeout = setTimeout(() => {
      wordElement.measureLayout(
        scrollViewRef.current,
        (x: number, y: number, width: number, height: number) => {
          // Keep current word more centered (increased from 120 to 200 for smoother feel)
          const targetY = Math.max(0, y - 200);
          scrollViewRef.current?.scrollTo({
            y: targetY,
            animated: true
          });
        },
        (error: any) => {
          console.log('Measure layout error:', error);
        }
      );
    }, 150); // Added 150ms debounce for smoother scrolling

    return () => clearTimeout(scrollTimeout);
  }, [currentWordIndex, isRecording, words.length, manualScrollEnabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const cleanup = async () => {
        if (audioRecordingRef.current) {
          try {
            await audioRecordingRef.current.stopAndUnloadAsync();
            await Audio.setAudioModeAsync({
              allowsRecordingIOS: false,
              playsInSilentModeIOS: false,
            });
          } catch (e) {
            console.log("Cleanup audio on unmount:", e);
          }
        }
      };
      cleanup();
    };
  }, []);

  // Update exposure when slider changes
  useEffect(() => {
    if (device) {
      const minExp = device.minExposure || -2;
      const maxExp = device.maxExposure || 2;
      exposure.value = minExp + (exposureValue + 2) * ((maxExp - minExp) / 4);
    }
  }, [exposureValue, device]);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const toggleCamera = () => {
    setCameraPosition((current) => (current === "front" ? "back" : "front"));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const toggleFlash = () => {
    if (!device?.hasFlash) return;
    setFlash((current) => (current === "off" ? "on" : "off"));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const toggleTorch = () => {
    if (!device?.hasTorch) return;
    setTorch((current) => (current === "off" ? "on" : "off"));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleEditPress = () => {
    setIsEditingScript(true);
    setEditedScriptText(getDisplayText());
  };

  const handleSaveEdit = () => {
    if (scriptId && editedScriptText.trim()) {
      const processedScript = LyricCueProcessor.processText({
        raw_text: editedScriptText,
        language: "en",
        tone: "professional",
        target_duration_seconds: 60,
        reading_speed_wpm: 150,
        features: {
          insert_pauses: true,
          insert_emphasis: true,
        },
      });

      upsertScript(processedScript, {
        id: scriptId,
        title: currentScript.script[0]?.text || "Edited Script",
        readingSpeed: 150,
        tone: "professional",
      });
    }
    setIsEditingScript(false);
  };

  const handleCancelEdit = () => {
    setIsEditingScript(false);
    setEditedScriptText("");
  };

  const getDisplayText = () => {
    if (!currentScript.script.length) return "";
    const totalLines = currentScript.script.length;
    const startIndex = Math.floor(startPoint * totalLines);
    const lines = currentScript.script.slice(startIndex).map((line) => line.text);
    return lines.join(" ");
  };

  const handleControlPress = (control: ActiveControl) => {
    if (activeControl === control) {
      setActiveControl(null);
    } else {
      setActiveControl(control);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const getTextSizeClass = () => {
    if (fontSize < 0.7) return "text-2xl";
    if (fontSize < 0.9) return "text-3xl";
    if (fontSize < 1.1) return "text-4xl";
    if (fontSize < 1.3) return "text-5xl";
    if (fontSize < 1.6) return "text-6xl";
    return "text-7xl";
  };

  // Show settings screen
  if (showSettings) {
    return (
      <TeleprompterSettingsScreen
        onBack={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={setSettings}
      />
    );
  }

  // Show permission request
  if (!hasCameraPermission) {
    return (
      <View className="flex-1 bg-black items-center justify-center px-6">
        <Text className="text-white text-2xl font-bold mb-4 text-center">Camera Permission Required</Text>
        <Text className="text-gray-400 text-base text-center mb-8">
          We need access to your camera to record videos.
        </Text>
        <Pressable
          onPress={requestCameraPermission}
          className="bg-orange-500 px-8 py-4 rounded-full"
        >
          <Text className="text-white font-semibold text-lg">Grant Permission</Text>
        </Pressable>
      </View>
    );
  }

  // Show no device error
  if (!device) {
    return (
      <View className="flex-1 bg-black items-center justify-center px-6">
        <Text className="text-white text-2xl font-bold mb-4 text-center">No Camera Found</Text>
        <Text className="text-gray-400 text-base text-center">
          Unable to find a camera device on this phone.
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 bg-black">
        {/* Camera View - Full screen */}
        <GestureDetector gesture={Gesture.Race(pinchGesture, tapGesture)}>
          <ReanimatedCamera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={true}
            video={true}
            audio={true}
            photo={true}
            torch={torch}
            animatedProps={animatedProps}
            onInitialized={() => {
              console.log('Camera initialized and ready');
              // Add a small delay to ensure the native view is fully mounted
              setTimeout(() => {
                setIsCameraReady(true);
              }, 100);
            }}
            onError={(error) => {
              console.error('Camera error:', error);
            }}
          />
        </GestureDetector>

        {/* Top Controls */}
        <View
          className="absolute top-0 left-0 right-0 z-20"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="flex-row items-center justify-between px-5">
            {/* Back Button */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // If we have a project ID, navigate to Takes screen
                if (currentProjectId && navigation) {
                  navigation.navigate("Takes", { projectId: currentProjectId });
                } else if (onBack) {
                  onBack();
                } else if (navigation) {
                  navigation.goBack();
                }
              }}
              className="w-10 h-10 items-center justify-center"
            >
              <ChevronLeft size={32} color="#FFFFFF" strokeWidth={2.5} />
            </Pressable>

            {/* Camera Controls Row */}
            <View className="flex-row items-center space-x-4">
              {/* Flash Toggle */}
              {device.hasFlash && (
                <Pressable
                  onPress={toggleFlash}
                  className="w-10 h-10 items-center justify-center"
                >
                  {flash === "on" ? (
                    <Zap size={24} color="#FFB800" strokeWidth={2} fill="#FFB800" />
                  ) : (
                    <ZapOff size={24} color="#FFFFFF" strokeWidth={2} />
                  )}
                </Pressable>
              )}

              {/* Torch Toggle */}
              {device.hasTorch && (
                <Pressable
                  onPress={toggleTorch}
                  className="w-10 h-10 items-center justify-center"
                >
                  {torch === "on" ? (
                    <Sun size={24} color="#FFB800" strokeWidth={2} fill="#FFB800" />
                  ) : (
                    <Moon size={24} color="#FFFFFF" strokeWidth={2} />
                  )}
                </Pressable>
              )}

              {/* Settings */}
              <Pressable
                onPress={() => setShowSettings(true)}
                className="w-10 h-10 items-center justify-center"
              >
                <MoreVertical size={28} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
            </View>
          </View>

          {/* Zoom Indicator */}
          {zoom.value > 1.1 && (
            <View className="absolute top-16 self-center bg-black/70 px-4 py-2 rounded-full">
              <Text className="text-white font-semibold">{zoom.value.toFixed(1)}x</Text>
            </View>
          )}
        </View>

        {/* Teleprompter Text - Only show if we have a script */}
        {currentScript.script.length > 0 && (
          !isRecording ? (
            <GestureDetector gesture={panGesture}>
              <Reanimated.View
                className="absolute z-10 bg-black/65 rounded-2xl p-4"
                style={{
                  left: `${(100 - containerSize.width) / 2}%`,
                  width: `${containerSize.width}%`,
                  top: insets.top + 80,
                  height: `${containerSize.height}%`,
                  transform: [
                    { translateX: containerPositionX.value },
                    { translateY: containerPositionY.value }
                  ],
                }}
              >
                {isEditingScript ? (
                  <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
                    <TextInput
                      className="text-white font-semibold leading-normal text-3xl p-4 rounded-xl w-full"
                      style={{ lineHeight: 44, minHeight: 200, backgroundColor: "rgba(0, 0, 0, 0.5)" }}
                      value={editedScriptText}
                      onChangeText={setEditedScriptText}
                      multiline
                      autoFocus
                      placeholder="Edit your script here..."
                      placeholderTextColor="#9CA3AF"
                    />
                    <View className="flex-row mt-4 space-x-3">
                      <Pressable
                        className="flex-1 px-5 py-3 rounded-lg mr-2 bg-blue-600"
                        onPress={handleSaveEdit}
                      >
                        <Text className="text-white text-sm font-semibold text-center">Save</Text>
                      </Pressable>
                      <Pressable
                        className="flex-1 px-5 py-3 rounded-lg bg-gray-700"
                        onPress={handleCancelEdit}
                      >
                        <Text className="text-white text-sm font-semibold text-center">Cancel</Text>
                      </Pressable>
                    </View>
                  </KeyboardAvoidingView>
                ) : (
                  <>
                    <ScrollView
                      ref={scrollViewRef}
                      style={{ flex: 1 }}
                      showsVerticalScrollIndicator={false}
                      scrollEnabled={true}
                      onScrollBeginDrag={() => setManualScrollEnabled(true)}
                      onScrollEndDrag={() => {
                        // Re-enable auto-scroll after 3 seconds of no manual scrolling
                        setTimeout(() => setManualScrollEnabled(false), 3000);
                      }}
                    >
                      <View className="flex-row flex-wrap">
                        {words.map((word, index) => {
                          const isCurrentWord = isRecording && index === currentWordIndex;
                          const isPastWord = isRecording && index < currentWordIndex;

                          return (
                            <View
                              key={index}
                              ref={(ref) => {
                                if (ref) {
                                  wordRefs.current.set(index, ref);
                                }
                              }}
                              style={{ marginRight: 8, marginBottom: 8 }}
                            >
                              <Text
                                className={`font-semibold leading-normal ${getTextSizeClass()}`}
                                style={{
                                  lineHeight: 44,
                                  color: isCurrentWord ? "#60A5FA" : isPastWord ? "#9CA3AF" : "#FFFFFF",
                                  backgroundColor: isCurrentWord ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                                  paddingHorizontal: isCurrentWord ? 4 : 0,
                                  borderRadius: 4,
                                }}
                              >
                                {word}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </ScrollView>

                    {!isRecording && (
                      <View className="mt-8 self-start">
                        <Pressable
                          onPress={handleEditPress}
                          className="w-11 h-11 rounded-full items-center justify-center bg-white/15"
                        >
                          <Edit size={20} color="#FFFFFF" strokeWidth={2} />
                        </Pressable>
                      </View>
                    )}
                  </>
                )}
              </Reanimated.View>
            </GestureDetector>
          ) : (
            <Reanimated.View
              className="absolute z-10 bg-black/65 rounded-2xl p-4"
              style={{
                left: `${(100 - containerSize.width) / 2}%`,
                width: `${containerSize.width}%`,
                top: insets.top + 80,
                height: `${containerSize.height}%`,
                transform: [
                  { translateX: containerPositionX.value },
                  { translateY: containerPositionY.value }
                ],
              }}
              pointerEvents="none"
            >
              {isEditingScript ? (
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
                  <TextInput
                    className="text-white font-semibold leading-normal text-3xl p-4 rounded-xl"
                    style={{ lineHeight: 44, minHeight: 200, backgroundColor: "rgba(0, 0, 0, 0.5)" }}
                    value={editedScriptText}
                    onChangeText={setEditedScriptText}
                    multiline
                    autoFocus
                    placeholder="Edit your script here..."
                    placeholderTextColor="#9CA3AF"
                  />
                  <View className="flex-row mt-4 space-x-3">
                    <Pressable
                      className="flex-1 px-5 py-3 rounded-lg mr-2 bg-blue-600"
                      onPress={handleSaveEdit}
                    >
                      <Text className="text-white text-sm font-semibold text-center">Save</Text>
                    </Pressable>
                    <Pressable
                      className="flex-1 px-5 py-3 rounded-lg bg-gray-700"
                      onPress={handleCancelEdit}
                    >
                      <Text className="text-white text-sm font-semibold text-center">Cancel</Text>
                    </Pressable>
                  </View>
                </KeyboardAvoidingView>
              ) : (
                <>
                  <ScrollView
                    ref={scrollViewRef}
                    style={{ flex: 1 }}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={true}
                    onScrollBeginDrag={() => setManualScrollEnabled(true)}
                    onScrollEndDrag={() => {
                      // Re-enable auto-scroll after 3 seconds of no manual scrolling
                      setTimeout(() => setManualScrollEnabled(false), 3000);
                    }}
                  >
                    <View className="flex-row flex-wrap">
                      {words.map((word, index) => {
                        const isCurrentWord = isRecording && index === currentWordIndex;
                        const isPastWord = isRecording && index < currentWordIndex;

                        return (
                          <View
                            key={index}
                            ref={(ref) => {
                              if (ref) {
                                wordRefs.current.set(index, ref);
                              }
                            }}
                            style={{ marginRight: 8, marginBottom: 8 }}
                          >
                            <Text
                              className={`font-semibold leading-normal ${getTextSizeClass()}`}
                              style={{
                                lineHeight: 44,
                                color: isCurrentWord ? "#60A5FA" : isPastWord ? "#9CA3AF" : "#FFFFFF",
                                backgroundColor: isCurrentWord ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                                paddingHorizontal: isCurrentWord ? 4 : 0,
                                borderRadius: 4,
                              }}
                            >
                              {word}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </ScrollView>

                  {!isRecording && (
                    <View className="mt-8 self-start">
                      <Pressable
                        onPress={handleEditPress}
                        className="w-11 h-11 rounded-full items-center justify-center bg-white/15"
                      >
                        <Edit size={20} color="#FFFFFF" strokeWidth={2} />
                      </Pressable>
                    </View>
                  )}
                </>
              )}
            </Reanimated.View>
          )
        )}

        {/* Recording Indicator */}
        {isRecording && !isPaused && (
          <View className="absolute top-20 left-5 flex-row items-center bg-red-500/90 px-3 py-2 rounded-full z-20">
            <View className="w-3 h-3 bg-white rounded-full mr-2" />
            <Text className="text-white font-semibold text-sm">REC</Text>
          </View>
        )}

        {/* Countdown */}
        {countdown !== null && (
          <View className="absolute inset-0 items-center justify-center bg-black/50 z-50">
            <Text className="text-white text-9xl font-bold">{countdown}</Text>
          </View>
        )}

        {/* Control Slider */}
        {activeControl && !isRecording && (
          <View
            className="absolute left-0 right-0 px-12 z-30"
            style={{ bottom: insets.bottom + 200 }}
          >
            {activeControl === "fontsize" ? (
              <View className="flex-row items-center justify-center">
                <View className="flex-row items-center bg-white/10 backdrop-blur-xl rounded-2xl px-4 py-3" style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                }}>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setFontSize(Math.max(0.5, fontSize - 0.1));
                    }}
                    className="w-11 h-11 rounded-full items-center justify-center bg-white/20 active:bg-white/30"
                  >
                    <Minus size={22} color="#FFFFFF" strokeWidth={2.5} />
                  </Pressable>

                  <View className="mx-6 min-w-[80px] items-center">
                    <Text className="text-white text-2xl font-semibold">
                      {Math.round(fontSize * 100)}%
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setFontSize(Math.min(2, fontSize + 0.1));
                    }}
                    className="w-11 h-11 rounded-full items-center justify-center bg-white/20 active:bg-white/30"
                  >
                    <Plus size={22} color="#FFFFFF" strokeWidth={2.5} />
                  </Pressable>
                </View>
              </View>
            ) : (
              <View className="flex-row items-center rounded-full py-3 px-6 bg-black/90">
                <Text className="text-white text-sm font-normal mr-4">
                  {activeControl === "speed" && "Speed"}
                  {activeControl === "startpoint" && "Start"}
                  {activeControl === "exposure" && "Exposure"}
                </Text>
                <View className="flex-1">
                  {activeControl === "speed" && (
                    <Slider
                      style={{ width: "100%", height: 40 }}
                      minimumValue={50}
                      maximumValue={200}
                      value={speed}
                      onValueChange={setSpeed}
                      minimumTrackTintColor="#FFFFFF"
                      maximumTrackTintColor="#FFFFFF40"
                      thumbTintColor="#FFFFFF"
                    />
                  )}
                  {activeControl === "startpoint" && (
                    <Slider
                      style={{ width: "100%", height: 40 }}
                      minimumValue={0}
                      maximumValue={1}
                      value={startPoint}
                      onValueChange={setStartPoint}
                      minimumTrackTintColor="#FFFFFF"
                      maximumTrackTintColor="#FFFFFF40"
                      thumbTintColor="#FFFFFF"
                    />
                  )}
                  {activeControl === "exposure" && (
                    <Slider
                      style={{ width: "100%", height: 40 }}
                      minimumValue={-2}
                      maximumValue={2}
                      value={exposureValue}
                      onValueChange={setExposureValue}
                      minimumTrackTintColor="#FFFFFF"
                      maximumTrackTintColor="#FFFFFF40"
                      thumbTintColor="#FFFFFF"
                    />
                  )}
                </View>
              </View>
            )}
          </View>
        )}

        {/* Bottom Controls */}
        <View className="absolute bottom-0 left-0 right-0 z-20">
          <View className="bg-black/60 pt-6">
            {/* Control Buttons - hide during recording */}
            {!isRecording && currentScript.script.length > 0 && (
              <View className="flex-row items-center justify-around px-6 mb-8">
                <Pressable
                  className="items-center"
                  onPress={() => handleControlPress("fontsize")}
                >
                  <Text className="text-white text-2xl font-normal">A</Text>
                  <Text className="text-white text-xs mt-1 font-normal">Font size</Text>
                </Pressable>

                <Pressable
                  className="items-center"
                  onPress={() => handleControlPress("speed")}
                >
                  <Gauge size={24} color="white" strokeWidth={1.5} />
                  <Text className="text-white text-xs mt-2 font-normal">Speed</Text>
                </Pressable>

                <Pressable
                  className="items-center"
                  onPress={() => handleControlPress("startpoint")}
                >
                  <View className="items-center justify-center w-6 h-6">
                    <View className="w-3.5 h-3.5 border-2 border-white rounded" style={{ borderTopWidth: 4, borderTopColor: "white" }} />
                  </View>
                  <Text className="text-white text-xs mt-2 font-normal">Start point</Text>
                </Pressable>

                <Pressable
                  className="items-center"
                  onPress={() => handleControlPress("exposure")}
                >
                  <Sun size={24} color="white" strokeWidth={1.5} />
                  <Text className="text-white text-xs mt-2 font-normal">Exposure</Text>
                </Pressable>
              </View>
            )}

            {/* Speed Controls During Recording */}
            {isRecording && currentScript.script.length > 0 && (
              <View className="flex-row items-center justify-center px-8 mb-8">
                <View className="items-center mr-8">
                  <Text className="text-white text-sm font-medium mb-3">
                    {Math.round(speed)} WPM
                  </Text>
                  <Pressable
                    onPress={() => {
                      console.log('[RecordScreen] Decreasing speed from', speed, 'to', Math.max(50, speed - 10));
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSpeed(Math.max(50, speed - 10));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center bg-red-500"
                  >
                    <Minus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>
                </View>

                <View className="items-center ml-8">
                  <Text className="text-white text-sm font-medium mb-3">
                    {Math.round(speed)} WPM
                  </Text>
                  <Pressable
                    onPress={() => {
                      console.log('[RecordScreen] Increasing speed from', speed, 'to', Math.min(200, speed + 10));
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSpeed(Math.min(200, speed + 10));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center bg-green-500"
                  >
                    <Plus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>
                </View>
              </View>
            )}

            {/* Record Button Row */}
            <View className="flex-row items-center justify-center px-8 mb-12">
              {/* Timer */}
              <View className="flex-1 items-start">
                <Text className="text-white text-lg font-medium">{formatTime(recMs)}</Text>
              </View>

              {/* Record/Pause/Stop Buttons */}
              <View className="flex-row items-center space-x-4">
                {isRecording && (
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                      if (isPaused) {
                        resumeRec();
                      } else {
                        pauseRec();
                      }
                    }}
                    className="w-16 h-16 rounded-full items-center justify-center bg-orange-500"
                  >
                    {isPaused ? (
                      <Play size={28} color="#FFFFFF" strokeWidth={2} fill="#FFFFFF" />
                    ) : (
                      <View className="flex-row space-x-1">
                        <View className="w-1.5 h-6 bg-white rounded" />
                        <View className="w-1.5 h-6 bg-white rounded" />
                      </View>
                    )}
                  </Pressable>
                )}

                {/* Main Record Button */}
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                    if (isRecording) {
                      stopRec();
                    } else {
                      startRec();
                    }
                  }}
                  disabled={countdown !== null}
                  className="w-20 h-20 rounded-full items-center justify-center bg-red-600"
                  style={{
                    shadowColor: "#EF4444",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                >
                  {isRecording ? (
                    <View className="w-7 h-7 rounded-sm bg-white" />
                  ) : (
                    <View className="w-14 h-14 rounded-full bg-red-700" />
                  )}
                </Pressable>
              </View>

              {/* Camera Flip */}
              <View className="flex-1 items-end">
                {!isRecording && (
                  <Pressable
                    onPress={toggleCamera}
                    className="items-center justify-center w-12 h-12"
                  >
                    <RotateCcw size={28} color="white" strokeWidth={2} />
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Success Notification */}
        {showSavedNotification && (
          <Animated.View
            className="absolute top-1/4 left-0 right-0 items-center z-50"
            style={{ opacity: notificationOpacity }}
          >
            <View className="px-6 py-4 rounded-2xl shadow-lg mx-6 bg-green-600">
              <Text className="text-white font-semibold text-base text-center">Video Saved!</Text>
              <Text className="text-white/90 text-sm text-center">Added to your library</Text>
            </View>
          </Animated.View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}
