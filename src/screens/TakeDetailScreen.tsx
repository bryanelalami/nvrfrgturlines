import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Image, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Trash2, Play, Pause, RotateCcw, RotateCw, FlipHorizontal2, AudioWaveform, MessageSquare, Crop } from "lucide-react-native";
import { useLibraryStore } from "../state/library";
import VideoPlayerModal from "../components/VideoPlayerModal";
import SubtitleLanguageBottomSheet from "../components/SubtitleLanguageBottomSheet";
import Slider from "@react-native-community/slider";

interface TakeDetailScreenProps {
  route: any;
  navigation: any;
}

export default function TakeDetailScreen({ route, navigation }: TakeDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const { takeId, projectId } = route.params || {};
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showSubtitleSheet, setShowSubtitleSheet] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0); // Current playback position (0-1)

  const recordings = useLibraryStore((s) => s.recordings);
  const scripts = useLibraryStore((s) => s.scripts);
  const removeRecording = useLibraryStore((s) => s.removeRecording);

  const take = takeId ? recordings[takeId] : null;
  const project = projectId ? scripts[projectId] : null;

  const handlePlayVideo = () => {
    console.log('[TakeDetailScreen] Play button pressed');
    console.log('[TakeDetailScreen] Video URI:', take?.uri);
    console.log('[TakeDetailScreen] Opening video player modal');
    setShowVideoPlayer(true);
  };

  const handleSliderChange = (value: number) => {
    console.log('[TakeDetailScreen] Slider changed to:', value);
    setCurrentPosition(value);
    // Open video player and seek to position
    setShowVideoPlayer(true);
  };

  const handleDeleteTake = () => {
    Alert.alert(
      "Delete Take",
      "Are you sure you want to delete this take? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            if (takeId) {
              removeRecording(takeId);
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  if (!take || !project) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <Text className="text-white">Take not found</Text>
      </View>
    );
  }

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  return (
    <View className="flex-1 bg-black">
      {/* Video Player Section - Takes most of the screen */}
      <View className="flex-1" style={{ backgroundColor: "#1a1a1a" }}>
        {take.thumbnailUri ? (
          <Image
            source={{ uri: take.thumbnailUri }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-full items-center justify-center bg-gray-900">
            <Text className="text-gray-500 text-lg">Video Player</Text>
          </View>
        )}

        {/* Top Overlay - Back, Title, Delete */}
        <View
          className="absolute top-0 left-0 right-0 flex-row items-center justify-between px-4"
          style={{ paddingTop: insets.top + 16, paddingBottom: 16 }}
        >
          {/* Back Button */}
          <Pressable
            onPress={() => navigation.goBack()}
            className="w-14 h-14 rounded-full items-center justify-center"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
          >
            <ChevronLeft size={28} color="#FF6B35" strokeWidth={2.5} />
          </Pressable>

          {/* Title */}
          <View
            className="px-6 py-3 rounded-full"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}
          >
            <Text className="text-orange-500 text-base font-bold">
              🟠 Teleprompter.com
            </Text>
          </View>

          {/* Delete Button */}
          <Pressable
            onPress={handleDeleteTake}
            className="w-14 h-14 rounded-full items-center justify-center"
            style={{ backgroundColor: "rgba(220, 38, 38, 0.9)" }}
          >
            <Trash2 size={24} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>

        {/* Center Play Controls */}
        <View className="absolute inset-0 items-center justify-center">
          <View className="flex-row items-center gap-8">
            {/* Rewind 10s */}
            <Pressable
              className="w-20 h-20 rounded-full items-center justify-center"
              style={{ backgroundColor: "rgba(128, 128, 128, 0.8)" }}
              onPress={() => console.log("Rewind 10s")}
            >
              <RotateCcw size={36} color="#FFFFFF" strokeWidth={2.5} />
              <Text className="text-white text-xs font-bold absolute bottom-5">10</Text>
            </Pressable>

            {/* Play/Pause */}
            <Pressable
              className="w-28 h-28 rounded-full items-center justify-center"
              style={{ backgroundColor: "rgba(128, 128, 128, 0.9)" }}
              onPress={handlePlayVideo}
            >
              <Play size={56} color="#FFFFFF" strokeWidth={2.5} />
            </Pressable>

            {/* Forward 10s */}
            <Pressable
              className="w-20 h-20 rounded-full items-center justify-center"
              style={{ backgroundColor: "rgba(128, 128, 128, 0.8)" }}
              onPress={() => console.log("Forward 10s")}
            >
              <RotateCw size={36} color="#FFFFFF" strokeWidth={2.5} />
              <Text className="text-white text-xs font-bold absolute bottom-5">10</Text>
            </Pressable>
          </View>
        </View>

        {/* Bottom Progress Bar */}
        <View className="absolute bottom-0 left-0 right-0 px-6 pb-4">
          {/* Time Display */}
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-white text-lg font-bold">{formatDuration(take.durationMs * currentPosition)}</Text>
            <Text className="text-white text-lg font-bold">-{formatDuration(take.durationMs * (1 - currentPosition))}</Text>
          </View>

          {/* Interactive Slider */}
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={1}
            value={currentPosition}
            onValueChange={setCurrentPosition}
            onSlidingComplete={handleSliderChange}
            minimumTrackTintColor="#FFFFFF"
            maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
            thumbTintColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Bottom Controls Section */}
      <View className="bg-black" style={{ paddingBottom: insets.bottom + 16 }}>
        {/* Edit Action Buttons - Horizontal Scroll */}
        <View className="px-4 py-4 pb-2">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
          >
            {/* Mirror Video */}
            <View className="items-center" style={{ width: 130 }}>
              <Pressable
                className="rounded-3xl items-center justify-center"
                style={{
                  backgroundColor: "#2a2a2a",
                  width: 130,
                  height: 130,
                }}
                onPress={() => console.log("Mirror Video")}
              >
                <FlipHorizontal2 size={56} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <Text
                className="text-white font-medium mt-3"
                numberOfLines={1}
                style={{ fontSize: 15 }}
              >
                Mirror Video
              </Text>
            </View>

            {/* Clean Audio */}
            <View className="items-center" style={{ width: 130 }}>
              <Pressable
                className="rounded-3xl items-center justify-center"
                style={{
                  backgroundColor: "#2a2a2a",
                  width: 130,
                  height: 130,
                }}
                onPress={() => console.log("Clean Audio")}
              >
                <AudioWaveform size={56} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <Text
                className="text-white font-medium mt-3"
                numberOfLines={1}
                style={{ fontSize: 15 }}
              >
                Clean Audio
              </Text>
            </View>

            {/* Add Subtitles */}
            <View className="items-center" style={{ width: 130 }}>
              <Pressable
                className="rounded-3xl items-center justify-center"
                style={{
                  backgroundColor: "#2a2a2a",
                  width: 130,
                  height: 130,
                }}
                onPress={() => setShowSubtitleSheet(true)}
              >
                <MessageSquare size={56} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <Text
                className="text-white font-medium mt-3"
                numberOfLines={1}
                style={{ fontSize: 15 }}
              >
                Add Subtitles
              </Text>
            </View>

            {/* Resize Video */}
            <View className="items-center" style={{ width: 130 }}>
              <Pressable
                className="rounded-3xl items-center justify-center"
                style={{
                  backgroundColor: "#2a2a2a",
                  width: 130,
                  height: 130,
                }}
                onPress={() => console.log("Resize Video")}
              >
                <Crop size={56} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
              <Text
                className="text-white font-medium mt-3"
                numberOfLines={1}
                style={{ fontSize: 15 }}
              >
                Resize Video
              </Text>
            </View>
          </ScrollView>
        </View>

        {/* Share Button */}
        <View className="px-4 pb-4 pt-2">
          <Pressable
            className="rounded-3xl items-center justify-center"
            style={{
              backgroundColor: "#FF6B35",
              paddingVertical: 20,
            }}
            onPress={() => console.log("Share")}
          >
            <Text className="text-black text-2xl font-black">Share</Text>
          </Pressable>
        </View>
      </View>

      {/* Subtitle Language Bottom Sheet */}
      <SubtitleLanguageBottomSheet
        isOpen={showSubtitleSheet}
        onClose={() => setShowSubtitleSheet(false)}
        onSelect={(language) => {
          console.log("Selected language:", language);
          setShowSubtitleSheet(false);

          // Navigate to subtitle style selector
          navigation.navigate('SubtitleStyleSelector', {
            takeId,
            projectId,
            language,
            videoUri: take.uri,
          });
        }}
      />

      {/* Video Player Modal */}
      <VideoPlayerModal
        visible={showVideoPlayer}
        videoUri={take.uri}
        initialPosition={currentPosition}
        onClose={() => setShowVideoPlayer(false)}
      />
    </View>
  );
}
