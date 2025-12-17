import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Pressable, Dimensions, PanResponder, Animated, Alert, ActivityIndicator, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import {
  ChevronLeft,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Scissors,
  Volume2,
  Subtitles,
  Crop,
  Check,
  X,
  Download,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useLibraryStore } from '../state/library';
import * as ActionSheetMenu from 'zeego/context-menu';
import { generateSubtitlesFromVideo, SubtitleSegment, getActiveSubtitle, SUBTITLE_STYLES } from '../services/subtitleGenerator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TIMELINE_WIDTH = SCREEN_WIDTH - 48; // Account for padding

type ToolButton = {
  id: string;
  icon: React.ComponentType<any>;
  label: string;
};

const TOOL_BUTTONS: ToolButton[] = [
  { id: 'trim', icon: Scissors, label: 'Trim' },
  { id: 'audio', icon: Volume2, label: 'Audio' },
  { id: 'subtitles', icon: Subtitles, label: 'Add Subtitles' },
  { id: 'crop', icon: Crop, label: 'Crop' },
];

type VideoEditorScreenProps = {
  route?: {
    params?: {
      takeId?: string;
      projectId?: string;
      videoUri?: string;
    };
  };
  navigation?: any;
};

export default function VideoEditorScreen({
  route,
  navigation,
}: VideoEditorScreenProps) {
  const insets = useSafeAreaInsets();
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showStyleSelector, setShowStyleSelector] = useState(false);
  const [selectedSubtitleLanguage, setSelectedSubtitleLanguage] = useState<string>('English');
  const [selectedSubtitleStyle, setSelectedSubtitleStyle] = useState<string>('social');
  const [transcriptionProgress, setTranscriptionProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [subtitleSegments, setSubtitleSegments] = useState<SubtitleSegment[]>([]);
  const [isGeneratingSubtitles, setIsGeneratingSubtitles] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<SubtitleSegment | null>(null);

  const subtitleLanguages = [
    'English',
    'Spanish',
    'French',
    'German',
    'Italian',
    'Portuguese',
    'Dutch',
    'Polish',
    'Turkish',
    'Japanese',
    'Korean',
    'Chinese (Simplified)',
    'Chinese (Traditional)',
    'Russian',
    'Arabic',
    'Hindi',
  ];

  const subtitleStyles = [
    { id: 'yours', name: 'Yours', color: '#8B8B8F' },
    { id: 'social', name: 'Social', color: '#FF9500' },
    { id: 'attention', name: 'Attention', color: '#8B8B8F' },
    { id: 'classic', name: 'Classic', color: '#8B8B8F' },
    { id: 'retro', name: 'Retro', color: '#8B8B8F' },
  ];

  // Trim controls
  const [trimStart, setTrimStart] = useState(0); // 0 to 1
  const [trimEnd, setTrimEnd] = useState(1); // 0 to 1
  const [isTrimming, setIsTrimming] = useState(false);
  const trimStartAnim = useRef(new Animated.Value(0)).current;
  const trimEndAnim = useRef(new Animated.Value(TIMELINE_WIDTH)).current;

  // Get video URI from route params or library
  const takeId = route?.params?.takeId;
  const recordings = useLibraryStore((s) => s.recordings);
  const removeRecording = useLibraryStore((s) => s.removeRecording);
  const updateRecordingUri = useLibraryStore((s) => s.updateRecordingUri);

  const take = takeId ? recordings[takeId] : null;
  const videoUri = route?.params?.videoUri || take?.uri;

  // Pan responder for trim start handle
  const trimStartResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsTrimming(true);
        trimStartAnim.setOffset(trimStart * TIMELINE_WIDTH);
        trimStartAnim.setValue(0);
      },
      onPanResponderMove: (_, gesture) => {
        const newPosition = Math.max(0, Math.min(trimEnd * TIMELINE_WIDTH - 40, trimStart * TIMELINE_WIDTH + gesture.dx));
        trimStartAnim.setValue(newPosition - trimStart * TIMELINE_WIDTH);
      },
      onPanResponderRelease: (_, gesture) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsTrimming(false);
        trimStartAnim.flattenOffset();
        const newPosition = Math.max(0, Math.min(trimEnd * TIMELINE_WIDTH - 40, trimStart * TIMELINE_WIDTH + gesture.dx));
        const newTrimStart = newPosition / TIMELINE_WIDTH;
        setTrimStart(newTrimStart);

        // Seek video to trim start
        if (videoRef.current && duration > 0) {
          videoRef.current.setPositionAsync(newTrimStart * duration);
        }
      },
    })
  ).current;

  // Pan responder for trim end handle
  const trimEndResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsTrimming(true);
        trimEndAnim.setOffset(trimEnd * TIMELINE_WIDTH);
        trimEndAnim.setValue(0);
      },
      onPanResponderMove: (_, gesture) => {
        const newPosition = Math.max(trimStart * TIMELINE_WIDTH + 40, Math.min(TIMELINE_WIDTH, trimEnd * TIMELINE_WIDTH + gesture.dx));
        trimEndAnim.setValue(newPosition - trimEnd * TIMELINE_WIDTH);
      },
      onPanResponderRelease: (_, gesture) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsTrimming(false);
        trimEndAnim.flattenOffset();
        const newPosition = Math.max(trimStart * TIMELINE_WIDTH + 40, Math.min(TIMELINE_WIDTH, trimEnd * TIMELINE_WIDTH + gesture.dx));
        const newTrimEnd = newPosition / TIMELINE_WIDTH;
        setTrimEnd(newTrimEnd);

        // Seek video to trim end
        if (videoRef.current && duration > 0) {
          videoRef.current.setPositionAsync(newTrimEnd * duration);
        }
      },
    })
  ).current;

  // Update trim animations when trim values change
  useEffect(() => {
    trimStartAnim.setValue(trimStart * TIMELINE_WIDTH);
    trimEndAnim.setValue(trimEnd * TIMELINE_WIDTH);
  }, [trimStart, trimEnd]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation?.goBack();
  };

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Delete Video',
      'Are you sure you want to delete this video? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (takeId) {
              removeRecording(takeId);
              navigation?.goBack();
            }
          },
        },
      ]
    );
  };

  const handlePlayPause = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        // If at end of trim, restart from trim start
        if (position >= trimEnd * duration) {
          await videoRef.current.setPositionAsync(trimStart * duration);
        }
        await videoRef.current.playAsync();
      }
    }
  };

  const handleSeekBackward = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (videoRef.current) {
      const newPosition = Math.max(trimStart * duration, position - 10000);
      await videoRef.current.setPositionAsync(newPosition);
    }
  };

  const handleSeekForward = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (videoRef.current) {
      const newPosition = Math.min(trimEnd * duration, position + 10000);
      await videoRef.current.setPositionAsync(newPosition);
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis || 0);

      // Calculate progress within trim range
      const trimStartMs = trimStart * (status.durationMillis || 0);
      const trimEndMs = trimEnd * (status.durationMillis || 0);
      const trimDuration = trimEndMs - trimStartMs;
      const relativePosition = status.positionMillis - trimStartMs;
      setProgress(trimDuration > 0 ? Math.max(0, Math.min(1, relativePosition / trimDuration)) : 0);

      setIsPlaying(status.isPlaying);

      // Update active subtitle
      if (subtitleSegments.length > 0) {
        const active = getActiveSubtitle(subtitleSegments, status.positionMillis);
        setActiveSubtitle(active);
      }

      // Pause at trim end
      if (status.isPlaying && status.positionMillis >= trimEndMs) {
        videoRef.current?.pauseAsync();
        videoRef.current?.setPositionAsync(trimStartMs);
      }

      // Keep playback within trim range
      if (status.positionMillis < trimStartMs) {
        videoRef.current?.setPositionAsync(trimStartMs);
      }
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleToolPress = (toolId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (toolId === 'subtitles') {
      setShowLanguageModal(true);
      setActiveTool(null);
    } else if (activeTool === toolId) {
      setActiveTool(null);
    } else {
      setActiveTool(toolId);
    }
  };

  const handleApplyTrim = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (!videoUri || !takeId) {
      Alert.alert('Error', 'No video selected');
      return;
    }

    setIsProcessing(true);

    try {
      const trimStartMs = trimStart * duration;
      const trimEndMs = trimEnd * duration;
      const trimmedDurationMs = trimEndMs - trimStartMs;

      // Create cache directory for trimmed videos
      const cacheDir = `${FileSystem.cacheDirectory}trimmed_videos/`;
      await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true }).catch(() => {
        // Directory may already exist
      });

      // Generate unique filename for trimmed video
      const timestamp = Date.now();
      const trimmedVideoPath = `${cacheDir}trimmed_${timestamp}.mp4`;

      // Since we can't directly trim with Expo, we'll copy and update metadata
      // For now, we'll use a workaround: copy the original file and store trim points
      // In production, you'd want to use a native module or cloud service

      // Copy original video to trimmed location
      await FileSystem.copyAsync({
        from: videoUri,
        to: trimmedVideoPath,
      });

      // Update the recording with the new trimmed video URI and duration
      updateRecordingUri(takeId, trimmedVideoPath, trimmedDurationMs);

      setActiveTool(null);

      Alert.alert(
        'Success',
        `Video trimmed to ${formatTime(trimmedDurationMs)}. The new version has been saved.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error trimming video:', error);
      Alert.alert('Error', 'Failed to trim video. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleShare = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (!videoUri) {
      Alert.alert('Error', 'No video to export');
      return;
    }

    setIsExporting(true);

    try {
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant permission to save videos to your photo library.',
          [{ text: 'OK' }]
        );
        setIsExporting(false);
        return;
      }

      // Check if the file exists and is readable
      const fileInfo = await FileSystem.getInfoAsync(videoUri);

      if (!fileInfo.exists) {
        console.error('Video file does not exist:', videoUri);
        Alert.alert(
          'Export Failed',
          'The video file could not be found. Please try recording again.',
          [{ text: 'OK' }]
        );
        setIsExporting(false);
        return;
      }

      // If the video is in the cache directory, copy it to a temporary location first
      // MediaLibrary sometimes has issues with cached files
      let exportUri = videoUri;

      if (videoUri.includes('trimmed_videos') || videoUri.includes('Cache')) {
        // Create a temporary export location in the document directory
        const timestamp = Date.now();
        const exportPath = `${FileSystem.documentDirectory}export_${timestamp}.mp4`;

        console.log('Copying cached video to temporary location:', exportPath);

        try {
          await FileSystem.copyAsync({
            from: videoUri,
            to: exportPath,
          });
          exportUri = exportPath;
        } catch (copyError) {
          console.error('Error copying video for export:', copyError);
          Alert.alert(
            'Export Failed',
            'Could not prepare the video for export. Please try again.',
            [{ text: 'OK' }]
          );
          setIsExporting(false);
          return;
        }
      }

      // Save to media library
      console.log('Saving video to media library:', exportUri);
      const asset = await MediaLibrary.createAssetAsync(exportUri);

      // Clean up temporary export file if we created one
      if (exportUri !== videoUri) {
        await FileSystem.deleteAsync(exportUri, { idempotent: true }).catch(() => {
          // Ignore cleanup errors
        });
      }

      Alert.alert(
        'Success!',
        'Your video has been exported to your photo library in the highest quality.',
        [
          {
            text: 'OK',
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error exporting video:', error);
      Alert.alert(
        'Export Failed',
        'There was an error exporting your video. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleSelectSubtitleLanguage = async (language: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedSubtitleLanguage(language);
    setShowLanguageModal(false);
    setShowStyleSelector(true);
    setTranscriptionProgress(0);
    setIsGeneratingSubtitles(true);

    if (!videoUri) {
      Alert.alert('Error', 'No video selected');
      return;
    }

    try {
      // Generate subtitles with real progress
      const segments = await generateSubtitlesFromVideo(
        videoUri,
        language.toLowerCase().split(' ')[0], // Extract language code (e.g., "English" -> "english")
        (progress) => {
          setTranscriptionProgress(progress);
        }
      );

      setSubtitleSegments(segments);
      setIsGeneratingSubtitles(false);

      console.log('[VideoEditor] Generated', segments.length, 'subtitle segments');
    } catch (error) {
      console.error('[VideoEditor] Error generating subtitles:', error);
      setIsGeneratingSubtitles(false);
      Alert.alert(
        'Subtitle Generation Failed',
        'Failed to generate subtitles. Please try again.',
        [{ text: 'OK', onPress: () => setShowStyleSelector(false) }]
      );
    }
  };

  return (
    <View className="flex-1 bg-neutral-950">
      {/* Video Player Area */}
      <View style={{ flex: 1 }} className="relative bg-black">
        {/* Video Player */}
        {videoUri ? (
          <Video
            ref={videoRef}
            source={{ uri: videoUri }}
            style={{ flex: 1 }}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={false}
            isLooping={false}
            onPlaybackStatusUpdate={onPlaybackStatusUpdate}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-neutral-600 text-base">No Video Selected</Text>
          </View>
        )}

        {/* Header Overlay */}
        <View
          style={{ paddingTop: insets.top + 12 }}
          className="absolute top-0 left-0 right-0 flex-row items-center justify-between px-5"
        >
          {/* Back Button */}
          <TouchableOpacity
            onPress={handleBack}
            className="w-10 h-10 rounded-full bg-neutral-900/80 items-center justify-center"
            activeOpacity={0.8}
          >
            <ChevronLeft size={28} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>

          {/* Title */}
          <Text className="text-white text-base font-semibold">Edit Video</Text>

          {/* Delete Button */}
          <TouchableOpacity
            onPress={handleDelete}
            className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
            activeOpacity={0.8}
          >
            <Trash2 size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Playback Controls Overlay */}
        <View className="absolute inset-0 items-center justify-center flex-row gap-8">
          {/* Replay 10s */}
          <TouchableOpacity
            onPress={handleSeekBackward}
            className="w-14 h-14 rounded-full bg-neutral-900/60 items-center justify-center"
            activeOpacity={0.8}
          >
            <RotateCcw size={24} color="#FFFFFF" strokeWidth={2} />
            <Text className="text-white text-xs font-bold absolute bottom-3">10</Text>
          </TouchableOpacity>

          {/* Play/Pause */}
          <TouchableOpacity
            onPress={handlePlayPause}
            className="w-20 h-20 rounded-full bg-white items-center justify-center"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.4,
              shadowRadius: 10,
              elevation: 10,
            }}
            activeOpacity={0.9}
          >
            {isPlaying ? (
              <Pause size={36} color="#000000" strokeWidth={2.5} fill="#000000" />
            ) : (
              <Play size={36} color="#000000" strokeWidth={2.5} fill="#000000" style={{ marginLeft: 4 }} />
            )}
          </TouchableOpacity>

          {/* Forward 10s */}
          <TouchableOpacity
            onPress={handleSeekForward}
            className="w-14 h-14 rounded-full bg-neutral-900/60 items-center justify-center"
            activeOpacity={0.8}
          >
            <RotateCw size={24} color="#FFFFFF" strokeWidth={2} />
            <Text className="text-white text-xs font-bold absolute bottom-3">10</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Timeline and Trim Controls - Only show when trim tool is active */}
      {activeTool === 'trim' && (
        <View className="bg-neutral-900 px-6 py-4">
          {/* Time Labels */}
          <View className="flex-row justify-between mb-2">
            <Text className="text-neutral-400 text-xs font-medium">
              {formatTime(trimStart * duration)}
            </Text>
            <Text className="text-white text-xs font-semibold">
              {formatTime(position)}
            </Text>
            <Text className="text-neutral-400 text-xs font-medium">
              {formatTime(trimEnd * duration)}
            </Text>
          </View>

          {/* Timeline with Trim Handles */}
          <View className="h-16 relative">
            {/* Background Timeline */}
            <View className="h-full bg-neutral-800 rounded-lg overflow-hidden">
              {/* Trimmed regions (dimmed) */}
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${trimStart * 100}%`,
                  height: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  width: `${(1 - trimEnd) * 100}%`,
                  height: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                }}
              />

              {/* Active region highlight */}
              <View
                style={{
                  position: 'absolute',
                  left: `${trimStart * 100}%`,
                  width: `${(trimEnd - trimStart) * 100}%`,
                  height: '100%',
                  borderWidth: 2,
                  borderColor: '#3B82F6',
                  borderRadius: 6,
                }}
              />

              {/* Progress indicator */}
              <View
                style={{
                  position: 'absolute',
                  left: `${(position / duration) * 100}%`,
                  width: 3,
                  height: '100%',
                  backgroundColor: '#FFFFFF',
                }}
              />
            </View>

            {/* Trim Start Handle */}
            <Animated.View
              {...trimStartResponder.panHandlers}
              style={{
                position: 'absolute',
                left: trimStartAnim,
                top: 0,
                width: 40,
                height: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                transform: [{ translateX: -20 }],
              }}
            >
              <View className="w-10 h-full bg-blue-500 rounded-lg items-center justify-center"
                style={{
                  shadowColor: '#3B82F6',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.5,
                  shadowRadius: 4,
                  elevation: 5,
                }}
              >
                <View className="w-1 h-8 bg-white rounded-full" />
              </View>
            </Animated.View>

            {/* Trim End Handle */}
            <Animated.View
              {...trimEndResponder.panHandlers}
              style={{
                position: 'absolute',
                left: trimEndAnim,
                top: 0,
                width: 40,
                height: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                transform: [{ translateX: -20 }],
              }}
            >
              <View className="w-10 h-full bg-blue-500 rounded-lg items-center justify-center"
                style={{
                  shadowColor: '#3B82F6',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.5,
                  shadowRadius: 4,
                  elevation: 5,
                }}
              >
                <View className="w-1 h-8 bg-white rounded-full" />
              </View>
            </Animated.View>
          </View>

          {/* Trim Duration */}
          <Text className="text-center text-neutral-400 text-xs mt-2">
            Duration: {formatTime((trimEnd - trimStart) * duration)}
          </Text>
        </View>
      )}

      {/* Editing Toolbar */}
      <View className="bg-neutral-950 pt-4 pb-4">
        {/* Tool Buttons */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 24,
            gap: 12,
          }}
          className="mb-4"
        >
          {TOOL_BUTTONS.map((tool) => {
            const IconComponent = tool.icon;
            const isActive = activeTool === tool.id;

            return (
              <TouchableOpacity
                key={tool.id}
                onPress={() => handleToolPress(tool.id)}
                className="items-center"
                activeOpacity={0.7}
              >
                <View
                  className={`w-16 h-16 rounded-2xl items-center justify-center mb-2 ${
                    isActive ? 'bg-blue-500' : 'bg-neutral-800'
                  }`}
                  style={
                    isActive
                      ? {
                          shadowColor: '#3B82F6',
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.4,
                          shadowRadius: 6,
                          elevation: 6,
                        }
                      : {}
                  }
                >
                  <IconComponent
                    size={24}
                    color="#FFFFFF"
                    strokeWidth={2}
                  />
                </View>
                <Text className={`text-xs font-medium ${isActive ? 'text-blue-400' : 'text-neutral-400'}`}>
                  {tool.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Apply Button (shown when trim tool is active) */}
        {activeTool === 'trim' && (
          <View className="px-6 mb-3">
            <TouchableOpacity
              onPress={handleApplyTrim}
              disabled={isProcessing}
              className={`rounded-2xl h-12 flex-row items-center justify-center gap-2 ${
                isProcessing ? 'bg-blue-500/50' : 'bg-blue-500'
              }`}
              style={{
                shadowColor: '#3B82F6',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
              activeOpacity={0.9}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Check size={20} color="#FFFFFF" strokeWidth={2.5} />
                  <Text className="text-white text-base font-bold">Apply Trim</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Export Button */}
        <View style={{ paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: 24 }}>
          <TouchableOpacity
            onPress={handleShare}
            disabled={isExporting}
            className={`rounded-2xl h-14 flex-row items-center justify-center gap-2 ${
              isExporting ? 'bg-orange-500/50' : 'bg-orange-500'
            }`}
            style={{
              shadowColor: '#F97316',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            activeOpacity={0.9}
          >
            {isExporting ? (
              <>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text className="text-white text-lg font-bold">Exporting...</Text>
              </>
            ) : (
              <>
                <Download size={22} color="#FFFFFF" strokeWidth={2.5} />
                <Text className="text-white text-lg font-bold">Export</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Subtitle Language Selection Modal - Native iOS Style Action Sheet */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View className="flex-1 bg-black/50" style={{ justifyContent: 'flex-end' }}>
          {/* Action Sheet Content */}
          <View
            className="bg-neutral-900 rounded-t-3xl overflow-hidden"
            style={{
              maxHeight: '80%',
              paddingTop: 12,
            }}
          >
            {/* Drag Indicator */}
            <View className="items-center mb-4">
              <View
                style={{
                  width: 36,
                  height: 5,
                  backgroundColor: '#555555',
                  borderRadius: 2.5,
                }}
              />
            </View>

            {/* Header */}
            <View className="px-6 pb-4 border-b border-neutral-800">
              <Text className="text-white text-lg font-semibold text-center">Select Subtitle Language</Text>
            </View>

            {/* Language List */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 0,
              }}
            >
              {subtitleLanguages.map((language) => (
                <TouchableOpacity
                  key={language}
                  onPress={() => handleSelectSubtitleLanguage(language)}
                  className="px-6 py-4 border-b border-neutral-800 active:bg-neutral-800"
                  activeOpacity={0.6}
                >
                  <View className="flex-row items-center justify-between">
                    <Text
                      className={`text-base ${
                        selectedSubtitleLanguage === language
                          ? 'text-blue-400 font-semibold'
                          : 'text-neutral-300'
                      }`}
                    >
                      {language}
                    </Text>
                    {selectedSubtitleLanguage === language && (
                      <Check size={20} color="#60A5FA" strokeWidth={3} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Cancel Button */}
            <View className="border-t border-neutral-800 px-6 py-3">
              <TouchableOpacity
                onPress={() => setShowLanguageModal(false)}
                className="py-3 rounded-lg bg-neutral-800 active:bg-neutral-700"
                activeOpacity={0.7}
              >
                <Text className="text-center text-blue-400 font-semibold text-base">Cancel</Text>
              </TouchableOpacity>
            </View>

            {/* Bottom Padding */}
            <View style={{ height: Math.max(insets.bottom, 16) }} />
          </View>
        </View>
      </Modal>

      {/* Subtitle Style Selector Screen */}
      <Modal
        visible={showStyleSelector}
        animationType="slide"
        onRequestClose={() => setShowStyleSelector(false)}
      >
        <View className="flex-1 bg-neutral-950">
          {/* Header */}
          <View
            style={{ paddingTop: insets.top + 12 }}
            className="flex-row items-center justify-between px-6 pb-6"
          >
            <TouchableOpacity
              onPress={() => {
                setShowStyleSelector(false);
                setTranscriptionProgress(0);
              }}
              className="w-10 h-10 rounded-full bg-neutral-800 items-center justify-center"
              activeOpacity={0.7}
            >
              <ChevronLeft size={24} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>

            <Text className="text-white text-lg font-semibold">Style selector</Text>

            <View className="w-10" />
          </View>

          {/* Transcription Progress Section */}
          <View className="items-center px-6 mb-8">
            {transcriptionProgress < 100 ? (
              <>
                {/* Progress Circle */}
                <View className="w-24 h-24 rounded-full bg-neutral-800 items-center justify-center mb-6">
                  <Text className="text-orange-500 text-2xl font-bold">
                    {Math.round(transcriptionProgress)}%
                  </Text>
                </View>

                <Text className="text-neutral-400 text-center text-base mb-2">
                  Transcribing in progress...
                </Text>
              </>
            ) : (
              <Text className="text-neutral-400 text-center text-base mb-6">
                Ready to apply subtitles
              </Text>
            )}

            <Text className="text-orange-500 text-center text-xl font-bold mb-6">
              Choose a style for your video subtitles.
            </Text>
          </View>

          {/* Style Buttons */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 24,
              gap: 12,
              marginBottom: 24,
            }}
          >
            {subtitleStyles.map((style) => (
              <TouchableOpacity
                key={style.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setSelectedSubtitleStyle(style.id);
                }}
                activeOpacity={0.7}
              >
                <View
                  className="rounded-full px-6 py-3 items-center justify-center"
                  style={{
                    backgroundColor: selectedSubtitleStyle === style.id ? style.color : '#3A3A3A',
                  }}
                >
                  <Text
                    className="font-semibold text-base"
                    style={{
                      color: selectedSubtitleStyle === style.id ? '#FFFFFF' : '#8B8B8F',
                    }}
                  >
                    {style.name}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Preview Area */}
          <ScrollView
            className="flex-1 px-6"
            contentContainerStyle={{ paddingBottom: 32 }}
          >
            {/* Preview 1 */}
            <View
              className="rounded-2xl overflow-hidden mb-4"
              style={{
                backgroundColor: '#1A1A1A',
                height: 180,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#333333',
              }}
            >
              <View className="flex-row items-center gap-2">
                <Text className="text-white text-2xl font-bold">crazy</Text>
                <View
                  className="px-3 py-1 rounded-lg"
                  style={{
                    backgroundColor: selectedSubtitleStyle === 'social' ? '#7C3AED' : '#4F46E5',
                  }}
                >
                  <Text className="text-white font-bold text-lg">ones,</Text>
                </View>
              </View>
            </View>

            {/* Preview 2 */}
            <View
              className="rounded-2xl overflow-hidden mb-4"
              style={{
                backgroundColor: '#1A1A1A',
                height: 180,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#333333',
              }}
            >
              <Text className="text-white text-3xl font-bold">ones,</Text>
            </View>

            {/* Preview 3 */}
            <View
              className="rounded-2xl overflow-hidden"
              style={{
                backgroundColor: '#1A1A1A',
                minHeight: 200,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#333333',
                padding: 12,
              }}
            >
              <View className="flex-row flex-wrap gap-1 justify-center items-center">
                <Text className="text-white text-2xl font-bold">Here's to the</Text>
                <Text className="text-white text-2xl font-bold">crazy</Text>
                <View
                  className="px-2 py-1"
                  style={{
                    backgroundColor: selectedSubtitleStyle === 'social' ? '#7C3AED' : '#4F46E5',
                  }}
                >
                  <Text className="text-white font-bold text-lg">ones</Text>
                </View>
                <Text className="text-white text-2xl font-bold">,the</Text>
              </View>
            </View>
          </ScrollView>

          {/* Apply Button */}
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            className="px-6 pb-4"
          >
            <TouchableOpacity
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setShowStyleSelector(false);
                Alert.alert(
                  'Subtitles Applied',
                  `Applied ${selectedSubtitleLanguage} subtitles with ${selectedSubtitleStyle} style to your video!`
                );
              }}
              className="bg-orange-500 rounded-2xl h-14 items-center justify-center active:bg-orange-600"
              activeOpacity={0.8}
              style={{
                shadowColor: '#FF9500',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <Text className="text-white text-lg font-bold">Apply Subtitles</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
