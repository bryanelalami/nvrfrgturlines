import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Animated, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, PanResponder, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions, CameraType } from "expo-camera";
import { Audio } from "expo-av";
import Slider from "@react-native-community/slider";
import * as VideoThumbnails from "expo-video-thumbnails";
import * as FileSystem from "expo-file-system";
import { OutputScript, LyricCueProcessor } from "../services/lyricCueProcessor";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { useNotificationsStore } from "../state/notifications";
import TeleprompterSettingsScreen, { defaultSettings, TeleprompterSettings } from "./TeleprompterSettingsScreen";
import { Maximize2, Type, Gauge, PlayCircle, Sparkles, Minus, Plus, X, Settings, Edit, RefreshCw, ChevronLeft, SkipBack, Play, SkipForward, User, MoreVertical, RotateCcw } from "lucide-react-native";
import * as Haptics from "expo-haptics";

interface TeleprompterScreenProps {
  script: OutputScript;
  scriptId?: string;
  onBack: () => void;
  navigation?: any;
}

type ActiveControl = "resize" | "fontsize" | "speed" | "startpoint" | "effects" | null;

export default function TeleprompterScreen({ script, scriptId, onBack, navigation }: TeleprompterScreenProps) {
  const insets = useSafeAreaInsets();
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";
  const [showSavedNotification, setShowSavedNotification] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [cameraFacing, setCameraFacing] = useState<CameraType>("front");
  const cameraRef = useRef<any>(null);
  const notificationOpacity = useRef(new Animated.Value(0)).current;

  // Hide tab bar when this screen is shown (TeleprompterScreen is rendered inline, not navigated to)
  useEffect(() => {
    if (navigation) {
      const parent = navigation.getParent?.();
      if (parent) {
        // Check iOS version for native tabs
        const isIOS = Platform.OS === "ios";
        const iosVersion = isIOS ? parseInt(Platform.Version as string, 10) : 0;
        const supportsNativeBottomTabs = isIOS && iosVersion >= 26;

        if (supportsNativeBottomTabs) {
          parent.setOptions({ tabBarVisible: false });
        } else {
          parent.setOptions({ tabBarStyle: { display: 'none' } });
        }
        console.log('[TeleprompterScreen] Hiding tab bar');
      }
    }

    return () => {
      // Show tab bar when unmounting
      if (navigation) {
        const parent = navigation.getParent?.();
        if (parent) {
          const isIOS = Platform.OS === "ios";
          const iosVersion = isIOS ? parseInt(Platform.Version as string, 10) : 0;
          const supportsNativeBottomTabs = isIOS && iosVersion >= 26;

          if (supportsNativeBottomTabs) {
            parent.setOptions({ tabBarVisible: true });
          } else {
            parent.setOptions({ tabBarStyle: undefined });
          }
          console.log('[TeleprompterScreen] Showing tab bar on unmount');
        }
      }
    };
  }, [navigation]);

  // Dynamic theme colors - Note: background stays black for camera recording
  const iconColor = "#FFFFFF"; // Icons always white for visibility on camera
  const textPrimaryColor = "#FFFFFF"; // Primary text always white
  const textSecondaryColor = "#9CA3AF"; // Secondary text (gray-400)
  const highlightColor = "#60A5FA"; // Current word highlight (blue-400)
  const editInputBgColor = "rgba(0, 0, 0, 0.5)"; // Edit input background
  const editSaveBtnColor = "#2563EB"; // Save button (blue-600)
  const editCancelBtnColor = "#374151"; // Cancel button (gray-700)
  const sliderTrackMinColor = "#FFFFFF"; // Slider minimum track
  const sliderTrackMaxColor = "#FFFFFF40"; // Slider maximum track (40% opacity)
  const sliderThumbColor = "#FFFFFF"; // Slider thumb
  const controlBgColor = "rgba(0, 0, 0, 0.9)"; // Control panel background
  const controlOverlayBgColor = "rgba(0, 0, 0, 0.6)"; // Bottom overlay background
  const recordButtonBgColor = "#FFFFFF"; // Record button background
  const recordingIndicatorColor = "#EF4444"; // Recording dot (red-500)
  const speedDecreaseColor = "#EF4444"; // Speed decrease button (red-500)
  const speedIncreaseColor = "#10B981"; // Speed increase button (green-500)
  const notificationBgColor = "#16A34A"; // Success notification (green-600)
  const placeholderTextColor = "#9CA3AF"; // Placeholder text (gray-400)

  // Control states
  const [activeControl, setActiveControl] = useState<ActiveControl>(null);
  const [textSize, setTextSize] = useState(1); // 0.5 to 2 for resize
  const [fontSize, setFontSize] = useState(26); // Font size in points (default 26pt)
  const [speed, setSpeed] = useState(80); // Speed in WPM (default 80 WPM)
  const [startPoint, setStartPoint] = useState(0); // 0 to 1 (percentage through script)
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<TeleprompterSettings>(defaultSettings);

  // Speed preview animation state
  const [previewWordIndex, setPreviewWordIndex] = useState(0);
  const [isPreviewingSpeed, setIsPreviewingSpeed] = useState(false);
  const previewIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Edit mode state
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [editedScriptText, setEditedScriptText] = useState("");

  // Recording state
  const addRecording = useLibraryStore((s) => s.addRecording);
  const updateRecordingThumbnail = useLibraryStore((s) => s.updateRecordingThumbnail);
  const upsertScript = useLibraryStore((s) => s.upsertScript);
  const setActiveScript = useLibraryStore((s) => s.setActiveScript);
  const updateScriptThumbnail = useLibraryStore((s) => s.updateScriptThumbnail);
  const addNotification = useNotificationsStore((s) => s.addNotification);
  const [isRecording, setIsRecording] = useState(false);
  const recStopRef = useRef<null | (() => Promise<{ uri: string; durationMs: number; sizeBytes?: number }>)>(null);
  const [recMs, setRecMs] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Teleprompter word highlighting state
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const audioRecordingRef = useRef<Audio.Recording | null>(null); // Use ref to track recording
  const [audioRecording, setAudioRecording] = useState<Audio.Recording | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const wordRefs = useRef<Map<number, any>>(new Map());

  // Smooth scrolling state
  const scrollY = useRef(new Animated.Value(0)).current;
  const animationFrameRef = useRef<number | null>(null);
  const lastSpeechTime = useRef<number>(0);
  const lastWordTime = useRef<number>(0); // Track when we last advanced a word
  const consecutiveSilenceCount = useRef<number>(0);
  const averageSpeechLevel = useRef<number>(-60);

  // Text position state for draggable text container
  const textPan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });

  // Text container size state
  const [containerSize, setContainerSize] = useState({ width: 80, height: 50 }); // percentage values
  const [isResizing, setIsResizing] = useState(false);
  const containerLayoutRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [textContentSize, setTextContentSize] = useState({ width: 0, height: 0 });

  // Parse script into words on mount or when script/startPoint changes
  useEffect(() => {
    const displayText = getDisplayText();
    const parsedWords = displayText.split(/\s+/).filter(w => w.length > 0);
    setWords(parsedWords);
    setCurrentWordIndex(0);
  }, [script, startPoint]);

  const startRec = async () => {
    // Start countdown first
    setCountdown(3);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(2);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(1);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCountdown(null);

    // Request camera permission if needed
    if (!cameraPermission?.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) return;
    }
    if (!cameraRef.current) return;

    setIsRecording(true);
    setRecMs(0);
    setCurrentWordIndex(0);

    // Start audio recording for voice detection
    try {
      // Clean up any existing recording first
      if (audioRecordingRef.current) {
        try {
          await audioRecordingRef.current.stopAndUnloadAsync();
        } catch (e) {
          console.log("Cleanup of old recording:", e);
        }
        audioRecordingRef.current = null;
        setAudioRecording(null);
      }

      // Reset audio mode first
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: false,
        });
      } catch (e) {
        console.log("Reset audio mode:", e);
      }

      // Wait a bit for cleanup
      await new Promise(resolve => setTimeout(resolve, 100));

      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        (status: any) => {
          // Only process if recording is properly initialized and recording
          if (!status.isRecording || status.metering === undefined || !audioRecordingRef.current) {
            return;
          }

          const metering = status.metering; // dB level from -160 (silence) to 0 (loud)
          const now = Date.now();

          // Adaptive threshold based on average speech level
          averageSpeechLevel.current = averageSpeechLevel.current * 0.95 + metering * 0.05;
          const adaptiveThreshold = Math.max(-50, averageSpeechLevel.current - 10);
          const isSpeaking = metering > adaptiveThreshold;

          if (isSpeaking) {
            lastSpeechTime.current = now;
            consecutiveSilenceCount.current = 0;

            // Calculate effective words per minute based on speed in WPM
            const effectiveWPM = speed;
            const msPerWord = (60000 / effectiveWPM);

            // Check if enough time has passed since last word advancement
            const timeSinceLastWord = now - lastWordTime.current;

            // Advance word index smoothly based on speaking timing
            if (timeSinceLastWord >= msPerWord * 0.5) {
              setCurrentWordIndex(prev => {
                const nextIndex = Math.min(prev + 1, words.length - 1);
                if (nextIndex !== prev) {
                  lastWordTime.current = now; // Update the time when we actually advance
                }
                return nextIndex;
              });
            }
          } else {
            consecutiveSilenceCount.current++;
            // If silent for more than 1 second (10 x 100ms), pause advancement
            if (consecutiveSilenceCount.current > 10) {
              // User paused speaking - don't advance
            }
          }
        },
        100 // Update every 100ms for smooth detection
      );

      // Set the recording ref AFTER creation succeeds
      audioRecordingRef.current = recording;
      setAudioRecording(recording);
      lastSpeechTime.current = Date.now();
      lastWordTime.current = Date.now();

      // Ensure recording is actually started before proceeding
      await recording.startAsync();
    } catch (error) {
      console.error("Failed to start audio monitoring:", error);
      // Continue with video recording even if audio monitoring fails
    }

    // Start recording (this returns a promise that resolves when stopped)
    const videoPromise = cameraRef.current.recordAsync();

    // Store the promise and setup stop function
    recStopRef.current = async () => {
      const video = await videoPromise;
      return { uri: video.uri, durationMs: recMs, sizeBytes: 0 };
    };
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
        setAudioRecording(null);

        await recording.stopAndUnloadAsync();

        // Reset audio mode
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
      cameraRef.current.stopRecording();
    }

    if (!recStopRef.current) return;
    const res = await recStopRef.current();

    let id = scriptId;
    if (!id) {
      id = upsertScript(script, { readingSpeed: 140, tone: script.mood.label, title: script.script[0]?.text });
      setActiveScript(id);
    }

    // Copy video to permanent location
    // The camera saves videos to a temporary cache directory that iOS can clean up
    // We need to copy it to a permanent location
    let permanentVideoUri = res.uri;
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
        from: res.uri,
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
    let recordingId: string | undefined;

    try {
      console.log("[TeleprompterScreen] Attempting to generate thumbnail from:", permanentVideoUri);
      const { uri } = await VideoThumbnails.getThumbnailAsync(permanentVideoUri, {
        time: 1000, // Get thumbnail at 1 second
      });
      thumbnailUri = uri;
      console.log("[TeleprompterScreen] Thumbnail generated successfully:", thumbnailUri);

      // Update project thumbnail with the first take's thumbnail
      if (id) {
        updateScriptThumbnail(id, uri);
        console.log("[TeleprompterScreen] Updated script thumbnail");
      }
    } catch (error) {
      console.error("[TeleprompterScreen] Failed to generate thumbnail immediately:", error);
      // We'll generate it asynchronously after saving
    }

    // Add recording first
    recordingId = addRecording({
      scriptId: id || "unknown",
      uri: permanentVideoUri,
      createdAt: Date.now(),
      durationMs: res.durationMs,
      sizeBytes: res.sizeBytes,
      isVideo: true,
      thumbnailUri,
    });

    // If thumbnail generation failed, try again asynchronously
    if (!thumbnailUri && recordingId) {
      console.log("[TeleprompterScreen] Attempting async thumbnail generation for recording:", recordingId);
      setTimeout(async () => {
        try {
          const { uri: asyncThumbnailUri } = await VideoThumbnails.getThumbnailAsync(permanentVideoUri, {
            time: 1000,
          });
          console.log("[TeleprompterScreen] Async thumbnail generated:", asyncThumbnailUri);
          updateRecordingThumbnail(recordingId, asyncThumbnailUri);

          // Also update script thumbnail if we haven't set it yet
          if (id) {
            updateScriptThumbnail(id, asyncThumbnailUri);
          }
        } catch (asyncError) {
          console.error("[TeleprompterScreen] Async thumbnail generation also failed:", asyncError);
        }
      }, 500); // Small delay to ensure file is fully written
    }
    setIsRecording(false);

    // Add notification for completed recording
    addNotification({
      type: 'video_complete',
      title: 'Recording Complete',
      message: `Your video has been recorded successfully (${Math.floor(res.durationMs / 1000)}s).`,
      metadata: { scriptId: id, recordingUri: permanentVideoUri }
    });

    console.log("[TeleprompterScreen] Recording saved, navigating to Takes screen with projectId:", id);

    // Always navigate to Takes view when stop is clicked
    if (navigation && id) {
      navigation.navigate("Takes", { projectId: id });
    } else {
      console.warn("[TeleprompterScreen] Navigation not available or no project ID");
    }
  };

  useEffect(() => {
    if (!isRecording) return;
    const start = Date.now();
    const id = setInterval(() => setRecMs(Date.now() - start), 100);
    return () => clearInterval(id);
  }, [isRecording]);

  // Smooth auto-scroll effect that follows the current word
  useEffect(() => {
    if (!isRecording || currentWordIndex >= words.length) return;

    const wordElement = wordRefs.current.get(currentWordIndex);
    if (!wordElement || !scrollViewRef.current) return;

    // Measure the current word position and smoothly scroll to it
    wordElement.measureLayout(
      scrollViewRef.current,
      (x: number, y: number, width: number, height: number) => {
        // Calculate target scroll position to keep word in view
        // Position the word at 30% from top of visible area for comfortable reading
        const targetY = Math.max(0, y - 120);

        // Smooth scroll animation
        scrollViewRef.current?.scrollTo({
          y: targetY,
          animated: true
        });
      },
      (error: any) => {
        console.log('Measure layout error:', error);
      }
    );
  }, [currentWordIndex, isRecording, words.length]);

  // Cleanup audio recording on unmount or when recording state changes
  useEffect(() => {
    return () => {
      // Cleanup animation frame
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      // Cleanup when component unmounts
      const cleanup = async () => {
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
              console.log("Cleanup audio mode on unmount:", e);
            }
          } catch (e) {
            console.log("Cleanup audio recording on unmount:", e);
          }
        }
      };
      cleanup();
    };
  }, []); // Empty dependency array - only run on unmount

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const toggleCamera = () => {
    setCameraFacing((current) => (current === "front" ? "back" : "front"));
  };

  // PanResponder for draggable text container
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isRecording, // Only allow dragging when not recording
      onMoveShouldSetPanResponder: () => !isRecording,
      onPanResponderGrant: () => {
        textPan.setOffset({
          x: textPosition.x,
          y: textPosition.y,
        });
        textPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: textPan.x, dy: textPan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        textPan.flattenOffset();
        const newX = textPosition.x + gesture.dx;
        const newY = textPosition.y + gesture.dy;

        // Get screen dimensions
        const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

        // Constrain position to screen bounds (with some padding)
        const maxX = screenWidth / 2 - 50;
        const minX = -screenWidth / 2 + 50;
        const maxY = screenHeight / 2 - 200;
        const minY = -screenHeight / 2 + 200;

        const constrainedX = Math.max(minX, Math.min(maxX, newX));
        const constrainedY = Math.max(minY, Math.min(maxY, newY));

        setTextPosition({ x: constrainedX, y: constrainedY });
        textPan.setValue({ x: constrainedX, y: constrainedY });
      },
    })
  ).current;

  // Resize state - track initial size when resize starts
  const resizeStartSize = useRef({ width: 80, height: 65 });
  const [activeResizeCorner, setActiveResizeCorner] = useState<'bottom-right' | null>(null);

  // Bottom-right corner resize handler
  const bottomRightResizeHandler = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isRecording && !isEditingScript,
      onStartShouldSetPanResponderCapture: () => !isRecording && !isEditingScript,
      onMoveShouldSetPanResponder: () => !isRecording && !isEditingScript,
      onMoveShouldSetPanResponderCapture: () => !isRecording && !isEditingScript,
      onPanResponderGrant: () => {
        resizeStartSize.current = { ...containerSize };
        setActiveResizeCorner('bottom-right');
        setIsResizing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      },
      onPanResponderMove: (_, gesture) => {
        const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

        // Convert pixel movement to percentage change
        // Use larger multiplier for more responsive resizing
        const widthChangePercent = (gesture.dx / screenWidth) * 150;
        const heightChangePercent = (gesture.dy / screenHeight) * 150;

        // Calculate new size
        let newWidth = resizeStartSize.current.width + widthChangePercent;
        let newHeight = resizeStartSize.current.height + heightChangePercent;

        // Constrain to min/max - allow full width (100%)
        newWidth = Math.max(30, Math.min(100, newWidth));
        newHeight = Math.max(20, Math.min(85, newHeight));

        setContainerSize({ width: newWidth, height: newHeight });
      },
      onPanResponderRelease: () => {
        setActiveResizeCorner(null);
        setIsResizing(false);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      },
    })
  ).current;

  // Handle Edit button press
  const handleEditPress = () => {
    setIsEditingScript(true);
    setEditedScriptText(getDisplayText());
  };

  // Handle Save edited script
  const handleSaveEdit = () => {
    // Process the edited text and update the script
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
        title: script.script[0]?.text || "Edited Script",
        readingSpeed: 150,
        tone: "professional",
      });
    }
    setIsEditingScript(false);
  };

  // Handle Cancel edit
  const handleCancelEdit = () => {
    setIsEditingScript(false);
    setEditedScriptText("");
  };

  // Get current script text to display
  const getDisplayText = () => {
    const totalLines = script.script.length;
    const startIndex = Math.floor(startPoint * totalLines);
    const lines = script.script.slice(startIndex).map((line) => line.text);
    return lines.join(" ");
  };

  const handleControlPress = (control: ActiveControl) => {
    if (activeControl === control) {
      setActiveControl(null);
      // Stop preview if closing speed control
      if (control === "speed") {
        stopSpeedPreview();
      }
    } else {
      setActiveControl(control);
      // Start preview if opening speed control
      if (control === "speed") {
        startSpeedPreview();
      }
    }
  };

  // Start speed preview animation
  const startSpeedPreview = () => {
    stopSpeedPreview(); // Clear any existing preview
    setIsPreviewingSpeed(true);
    setPreviewWordIndex(0);

    const msPerWord = 60000 / speed;
    previewIntervalRef.current = setInterval(() => {
      setPreviewWordIndex(prev => {
        if (prev >= words.length - 1) {
          return 0; // Loop back to start
        }
        return prev + 1;
      });
    }, msPerWord);
  };

  // Stop speed preview animation
  const stopSpeedPreview = () => {
    if (previewIntervalRef.current) {
      clearInterval(previewIntervalRef.current);
      previewIntervalRef.current = null;
    }
    setIsPreviewingSpeed(false);
    setPreviewWordIndex(0);
  };

  // Update preview speed when speed changes
  const updatePreviewSpeed = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (isPreviewingSpeed) {
      startSpeedPreview(); // Restart with new speed
    }
  };

  // Get font size - now returns the actual fontSize in points
  const getFontSize = () => {
    return fontSize;
  };

  // If showing settings, render settings screen
  if (showSettings) {
    return (
      <TeleprompterSettingsScreen
        onBack={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={setSettings}
      />
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Camera View - Full screen background */}
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={cameraFacing} mode="video" pointerEvents="none" />

      {/* Top Header - iOS Style */}
      <View
        className="absolute top-0 left-0 right-0 px-5 flex-row items-center justify-between z-20"
        style={{ paddingTop: insets.top + 12 }}
        pointerEvents="box-none"
      >
        {/* Back Button */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onBack();
          }}
          style={({ pressed }) => ({
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <ChevronLeft size={32} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>

        {/* Three Dots Menu */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowSettings(true);
          }}
          style={({ pressed }) => ({
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <MoreVertical size={28} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>

      {/* Text Display - Draggable and Resizable container with semi-transparent background */}
      <Animated.View
        {...panResponder.panHandlers}
        pointerEvents="box-none"
        onLayout={(event) => {
          const { x, y, width, height } = event.nativeEvent.layout;
          containerLayoutRef.current = { x, y, width, height };
        }}
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            width: `${containerSize.width}%`,
            alignSelf: 'center',
            top: insets.top + 80,
            height: `${containerSize.height}%`,
            zIndex: 10,
            transform: [
              { translateX: textPan.x },
              { translateY: textPan.y }
            ]
          }
        ]}
      >
        {/* Dynamic background that adapts to content */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            borderRadius: 8,
            borderWidth: isResizing ? 2 : 0,
            borderColor: 'rgba(96, 165, 250, 0.5)',
          }}
        />

        <View pointerEvents="auto" style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 16, zIndex: 20 }}>
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            scrollEnabled={!isRecording && !isEditingScript}
            onContentSizeChange={(w, h) => setTextContentSize({ width: w, height: h })}
          >
            {isEditingScript ? (
              <TextInput
                className="text-white font-semibold leading-normal"
                style={{
                  fontSize: getFontSize(),
                  lineHeight: getFontSize() * 1.5,
                  color: textPrimaryColor,
                }}
                value={editedScriptText}
                onChangeText={setEditedScriptText}
                multiline
                autoFocus
                placeholder="Edit your script here..."
                placeholderTextColor={placeholderTextColor}
                onBlur={handleSaveEdit}
              />
            ) : (
              <View className="flex-row flex-wrap">
                {words.map((word, index) => {
                  const isCurrentWord = isRecording && index === currentWordIndex;
                  const isPastWord = isRecording && index < currentWordIndex;
                  const isPreviewWord = isPreviewingSpeed && index === previewWordIndex;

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
                        className="font-semibold leading-normal"
                        style={{
                          fontSize: getFontSize(),
                          lineHeight: getFontSize() * 1.5,
                          color: isCurrentWord ? highlightColor : isPastWord ? textSecondaryColor : isPreviewWord ? '#FCD34D' : textPrimaryColor,
                          backgroundColor: (isCurrentWord || isPreviewWord) ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                          paddingHorizontal: (isCurrentWord || isPreviewWord) ? 4 : 0,
                          borderRadius: 4,
                        }}
                      >
                        {word}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>

          {/* Edit Button - below text - only show when not recording */}
          {!isRecording && (
            <View className="mt-4 flex-row items-center gap-3">
              <Pressable
                onPress={isEditingScript ? handleSaveEdit : handleEditPress}
                className="w-11 h-11 rounded-full items-center justify-center"
                style={{ backgroundColor: isEditingScript ? "#10B981" : "rgba(255, 255, 255, 0.15)" }}
              >
                {isEditingScript ? (
                  <Text className="text-white text-lg font-bold">✓</Text>
                ) : (
                  <Edit size={20} color="#FFFFFF" strokeWidth={2} />
                )}
              </Pressable>

              {isEditingScript && (
                <Pressable
                  onPress={handleCancelEdit}
                  className="w-11 h-11 rounded-full items-center justify-center"
                  style={{ backgroundColor: "#EF4444" }}
                >
                  <X size={20} color="#FFFFFF" strokeWidth={2} />
                </Pressable>
              )}
            </View>
          )}
        </View>
      </Animated.View>

      {/* Resize Handle - positioned at bottom center OUTSIDE the container */}
      {!isRecording && !isEditingScript && (() => {
        const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
        const containerWidthPx = (containerSize.width / 100) * screenWidth;
        const containerHeightPx = (containerSize.height / 100) * screenHeight;
        const containerLeft = (screenWidth - containerWidthPx) / 2;
        const containerTop = insets.top + 80;
        const containerBottom = containerTop + containerHeightPx;
        const containerCenterX = screenWidth / 2; // Center of screen (same as container center since container is centered)

        return (
          <Animated.View
            {...bottomRightResizeHandler.panHandlers}
            style={{
              position: 'absolute',
              left: containerCenterX - 22, // Center the 44px button
              top: containerBottom - 22, // Position at bottom edge
              width: 64,
              height: 64,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 200,
              transform: [
                { translateX: textPan.x },
                { translateY: textPan.y }
              ]
            }}
          >
            <View style={{
              width: 44,
              height: 44,
              backgroundColor: 'rgba(96, 165, 250, 0.95)',
              borderRadius: 22,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: '#FFFFFF',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.6,
              shadowRadius: 6,
              elevation: 10,
            }}>
              <Maximize2 size={22} color="#FFFFFF" strokeWidth={2.5} />
            </View>
          </Animated.View>
        );
      })()}

      {/* Success Notification */}
      {showSavedNotification && (
        <Animated.View className="absolute top-1/4 left-0 right-0 items-center z-50" style={{ opacity: notificationOpacity }}>
          <View className="px-6 py-4 rounded-2xl shadow-lg mx-6" style={{ backgroundColor: notificationBgColor }}>
            <Text className="text-white font-semibold text-base text-center">Video Saved!</Text>
            <Text className="text-white/90 text-sm text-center">Added to your library</Text>
          </View>
        </Animated.View>
      )}

      {/* Control Slider - Shows just above bottom controls when active */}
      {activeControl && !isRecording && (
        <View
          className="absolute left-0 right-0 px-6 z-30"
          style={{
            bottom: insets.bottom + 160,
          }}
        >
          <View className="flex-row items-center rounded-xl py-3 px-4 gap-3" style={{ backgroundColor: controlBgColor }}>
            <Pressable
              onPress={() => {
                if (activeControl === "fontsize") {
                  setFontSize(26); // Reset to default 26pt
                } else if (activeControl === "resize") {
                  if (textSize === 0.5) setTextSize(2);
                  else if (textSize === 2) setTextSize(0.5);
                  else setTextSize(1);
                } else if (activeControl === "speed") {
                  updatePreviewSpeed(80); // Reset to default 80 WPM
                } else if (activeControl === "startpoint") {
                  setStartPoint(0);
                }
              }}
            >
              <Text className="text-white text-sm font-semibold">Reset</Text>
            </Pressable>
            <View className="flex-1">
              {activeControl === "fontsize" ? (
                <View className="flex-row items-center justify-center gap-4">
                  {/* Decrease Font Size Button */}
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setFontSize(Math.max(12, fontSize - 2));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: "#EF4444" }}
                  >
                    <Minus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>

                  {/* Font Size Display */}
                  <View className="px-6 py-2 rounded-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.15)" }}>
                    <Text className="text-white text-lg font-bold">{fontSize}pt</Text>
                  </View>

                  {/* Increase Font Size Button */}
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setFontSize(Math.min(48, fontSize + 2));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: "#10B981" }}
                  >
                    <Plus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>
                </View>
              ) : activeControl === "resize" ? (
                <Slider
                  style={{ width: "100%", height: 40 }}
                  minimumValue={0.5}
                  maximumValue={2}
                  value={textSize}
                  onValueChange={setTextSize}
                  minimumTrackTintColor={sliderTrackMinColor}
                  maximumTrackTintColor={sliderTrackMaxColor}
                  thumbTintColor={sliderThumbColor}
                />
              ) : activeControl === "speed" ? (
                <View className="flex-row items-center justify-center gap-4">
                  {/* Decrease Speed Button */}
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      updatePreviewSpeed(Math.max(60, speed - 10));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: "#EF4444" }}
                  >
                    <Minus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>

                  {/* Speed Display */}
                  <View className="px-6 py-2 rounded-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.15)" }}>
                    <Text className="text-white text-lg font-bold">{speed} WPM</Text>
                  </View>

                  {/* Increase Speed Button */}
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      updatePreviewSpeed(Math.min(240, speed + 10));
                    }}
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: "#10B981" }}
                  >
                    <Plus size={24} color="white" strokeWidth={2.5} />
                  </Pressable>
                </View>
              ) : activeControl === "startpoint" ? (
                <Slider
                  style={{ width: "100%", height: 40 }}
                  minimumValue={0}
                  maximumValue={1}
                  value={startPoint}
                  onValueChange={setStartPoint}
                  minimumTrackTintColor={sliderTrackMinColor}
                  maximumTrackTintColor={sliderTrackMaxColor}
                  thumbTintColor={sliderThumbColor}
                />
              ) : null}
            </View>
          </View>
        </View>
      )}

      {/* Bottom Controls Section */}
      <View className="absolute bottom-0 left-0 right-0 z-20" pointerEvents="box-none">
        {/* Dark semi-transparent background */}
        <View className="bg-black/60 pt-6" pointerEvents="box-none">
        {/* Four Control Buttons Row - hide during recording */}
        {!isRecording && (
          <View className="flex-row items-center justify-around px-6 mb-8" pointerEvents="auto">
            <Pressable
              className="items-center"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleControlPress("fontsize");
              }}
            >
              <Text className="text-white text-2xl font-normal">A</Text>
              <Text className="text-white text-xs mt-1 font-normal">Font size</Text>
            </Pressable>

            <Pressable
              className="items-center"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleControlPress("speed");
              }}
            >
              <Gauge size={24} color="white" strokeWidth={1.5} />
              <Text className="text-white text-xs mt-2 font-normal">Speed</Text>
            </Pressable>

            <Pressable
              className="items-center"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleControlPress("startpoint");
              }}
            >
              <View className="items-center justify-center w-6 h-6">
                <View className="w-3.5 h-3.5 border-2 border-white rounded" style={{ borderTopWidth: 4, borderTopColor: "white" }} />
              </View>
              <Text className="text-white text-xs mt-2 font-normal">Start point</Text>
            </Pressable>

            <Pressable
              className="items-center"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleControlPress("effects");
              }}
            >
              <Sparkles size={24} color="white" strokeWidth={1.5} />
              <Text className="text-white text-xs mt-2 font-normal">Effects</Text>
            </Pressable>
          </View>
        )}

        {/* Speed Controls During Recording - Show only when recording */}
        {isRecording && (
          <View className="flex-row items-center justify-center px-8 mb-8" pointerEvents="auto">
            {/* Decrease Speed Button - Left (Red) */}
            <View className="items-center mr-8">
              <Text className="text-white text-sm font-medium mb-3">
                {speed} WPM
              </Text>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSpeed(Math.max(60, speed - 10));
                }}
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: "#EF4444" }}
              >
                <Minus size={24} color="white" strokeWidth={2.5} />
              </Pressable>
            </View>

            {/* Increase Speed Button - Right (Green) */}
            <View className="items-center ml-8">
              <Text className="text-white text-sm font-medium mb-3">
                {speed} WPM
              </Text>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSpeed(Math.min(240, speed + 10));
                }}
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{ backgroundColor: "#10B981" }}
              >
                <Plus size={24} color="white" strokeWidth={2.5} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Record Button, Timer and Camera Flip - Bottom Row */}
        <View className="flex-row items-center justify-center px-8 mb-6" pointerEvents="auto">
          {/* Timer - left side */}
          <View className="flex-1 items-start">
            <Text className="text-white text-lg font-medium">{formatTime(isRecording ? recMs : 0)}</Text>
          </View>

          {/* Record Button - center */}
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
            className="w-20 h-20 rounded-full items-center justify-center mx-4"
            style={{
              backgroundColor: "#EF4444",
              shadowColor: "#EF4444",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.5,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            {isRecording ? (
              <View className="w-7 h-7 rounded-sm" style={{ backgroundColor: "#FFFFFF" }} />
            ) : countdown !== null ? (
              <Text className="text-white text-3xl font-bold">{countdown}</Text>
            ) : (
              <View className="w-14 h-14 rounded-full" style={{ backgroundColor: "#DC2626" }} />
            )}
          </Pressable>

          {/* Camera Flip Button - right side - hide during recording */}
          <View className="flex-1 items-end">
            {!isRecording && (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleCamera();
                }}
                className="items-center justify-center w-12 h-12"
              >
                <RotateCcw size={28} color="white" strokeWidth={2} />
              </Pressable>
            )}
          </View>
        </View>
        </View>
      </View>
    </View>
  );
}
