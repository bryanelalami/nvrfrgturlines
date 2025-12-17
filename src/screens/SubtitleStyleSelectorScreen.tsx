import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { SubtitleSegment, SubtitleStyle, SUBTITLE_STYLES, getActiveSubtitle, generateSubtitlesFromVideo } from '../services/subtitleGenerator';
import { useLibraryStore } from '../state/library';

interface SubtitleStyleSelectorScreenProps {
  route: {
    params: {
      takeId: string;
      projectId?: string;
      language: string;
      videoUri: string;
    };
  };
  navigation: any;
}

export default function SubtitleStyleSelectorScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { takeId, language, videoUri } = route.params;
  const videoRef = useRef<Video>(null);

  const [selectedStyle, setSelectedStyle] = useState<string>('social');
  const [isGenerating, setIsGenerating] = useState(true);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [subtitleSegments, setSubtitleSegments] = useState<SubtitleSegment[]>([]);
  const [activeSubtitle, setActiveSubtitle] = useState<SubtitleSegment | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  const updateRecordingSubtitles = useLibraryStore((s) => s.updateRecordingSubtitles);

  // Generate subtitles on mount
  useEffect(() => {
    generateSubtitles();
  }, []);

  const generateSubtitles = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      const segments = await generateSubtitlesFromVideo(
        videoUri,
        language.toLowerCase().split(' ')[0],
        (progress) => {
          setGenerationProgress(progress);
        }
      );

      setSubtitleSegments(segments);
      setIsGenerating(false);

      // Auto-play video for preview
      setTimeout(() => {
        videoRef.current?.playAsync();
      }, 500);
    } catch (error) {
      console.error('[SubtitleStyleSelector] Error generating subtitles:', error);
      setIsGenerating(false);
      Alert.alert(
        'Generation Failed',
        'Failed to generate subtitles. Please try again.',
        [
          { text: 'Retry', onPress: generateSubtitles },
          { text: 'Cancel', onPress: () => navigation.goBack() }
        ]
      );
    }
  };

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setIsPlaying(status.isPlaying);

      // Update active subtitle
      if (subtitleSegments.length > 0) {
        const active = getActiveSubtitle(subtitleSegments, status.positionMillis);
        setActiveSubtitle(active);
      }
    }
  };

  const handleApplySubtitles = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Save subtitles to the recording
    updateRecordingSubtitles(takeId, {
      segments: subtitleSegments,
      style: selectedStyle,
      language: language,
    });

    Alert.alert(
      'Subtitles Applied',
      'Your subtitles have been saved and will appear when you play or export this video.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const renderSubtitleOverlay = () => {
    if (!activeSubtitle) return null;

    const style = SUBTITLE_STYLES[selectedStyle];
    if (!style) return null;

    const words = activeSubtitle.text.split(' ');
    const middleIndex = Math.floor(words.length / 2);

    return (
      <View
        style={{
          position: 'absolute',
          left: 20,
          right: 20,
          [style.position === 'top' ? 'top' : style.position === 'center' ? 'top' : 'bottom']:
            style.position === 'top' ? 60 : style.position === 'center' ? '40%' : 80,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {words.map((word, index) => {
            const isHighlighted = index === middleIndex && style.highlightColor;

            return (
              <View
                key={`${activeSubtitle.start}-${index}`}
                style={{
                  backgroundColor: isHighlighted ? style.highlightColor : style.backgroundColor,
                  paddingHorizontal: style.padding || 0,
                  paddingVertical: (style.padding || 0) / 2,
                  borderRadius: style.borderRadius || 0,
                }}
              >
                <Text
                  style={{
                    fontSize: style.fontSize,
                    fontWeight: style.fontWeight,
                    color: style.color,
                    textAlign: style.textAlign,
                  }}
                >
                  {word}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-black">
      {/* Video Preview with Subtitle Overlay */}
      <View style={{ flex: 1, position: 'relative' }}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={{ flex: 1 }}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={false}
          isLooping={true}
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        />

        {/* Subtitle Overlay */}
        {!isGenerating && renderSubtitleOverlay()}

        {/* Header */}
        <View
          style={{ paddingTop: insets.top + 12 }}
          className="absolute top-0 left-0 right-0 flex-row items-center justify-between px-5"
        >
          <Pressable
            onPress={() => navigation.goBack()}
            className="w-12 h-12 rounded-full items-center justify-center"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
          >
            <ChevronLeft size={28} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>

          <View
            className="px-6 py-3 rounded-full"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          >
            <Text className="text-white text-base font-semibold">
              {isGenerating ? 'Generating...' : 'Choose Style'}
            </Text>
          </View>

          <View className="w-12" />
        </View>

        {/* Generation Progress */}
        {isGenerating && (
          <View className="absolute inset-0 items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <View className="items-center">
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text className="text-white text-xl font-bold mt-6">
                {Math.round(generationProgress)}%
              </Text>
              <Text className="text-gray-400 text-base mt-2">
                Generating subtitles in {language}...
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Bottom Controls */}
      {!isGenerating && (
        <View className="bg-neutral-950" style={{ paddingBottom: insets.bottom + 16 }}>
          {/* Style Selection */}
          <View className="px-5 py-6">
            <Text className="text-white text-lg font-bold mb-4">Select Style</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {Object.values(SUBTITLE_STYLES).map((style) => (
                <TouchableOpacity
                  key={style.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setSelectedStyle(style.id);
                  }}
                  activeOpacity={0.7}
                >
                  <View
                    className="rounded-2xl px-6 py-4 items-center justify-center min-w-[120px]"
                    style={{
                      backgroundColor: selectedStyle === style.id ? '#FF6B35' : '#2a2a2a',
                      borderWidth: selectedStyle === style.id ? 2 : 0,
                      borderColor: '#FF6B35',
                    }}
                  >
                    <Text
                      className="font-bold text-base"
                      style={{
                        color: selectedStyle === style.id ? '#FFFFFF' : '#9CA3AF',
                      }}
                    >
                      {style.name}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Subtitle Info */}
          <View className="px-5 pb-4">
            <Text className="text-gray-400 text-sm text-center">
              {subtitleSegments.length} subtitle segments • {language}
            </Text>
          </View>

          {/* Apply Button */}
          <View className="px-5">
            <TouchableOpacity
              onPress={handleApplySubtitles}
              className="bg-orange-500 rounded-3xl py-5 items-center justify-center"
              style={{
                shadowColor: '#FF6B35',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
                elevation: 8,
              }}
              activeOpacity={0.9}
            >
              <Text className="text-white text-xl font-black">Apply Subtitles</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
