import React, { useRef, useState } from "react";
import { View, Text, Pressable, FlatList, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLibraryStore } from "../state/library";
import { Audio } from "expo-av";
import { Video, ResizeMode } from "expo-av";
import { usePreferencesStore } from "../state/preferences";

export default function RecordingsScreen() {
  const insets = useSafeAreaInsets();
  const recordings = Object.values(useLibraryStore((s) => s.recordings)).sort((a,b)=>b.createdAt-a.createdAt);
  const scripts = useLibraryStore((s)=>s.scripts);
  const removeRecording = useLibraryStore((s)=>s.removeRecording);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [currentVideoUri, setCurrentVideoUri] = useState<string | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const videoRef = useRef<any>(null);

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Dynamic color variables
  const bgColor = isDark ? "#111827" : "#F9FAFB";
  const textColor = isDark ? "#FFFFFF" : "#111827";
  const textSecondaryColor = isDark ? "#9CA3AF" : "#6B7280";
  const borderColor = isDark ? "#374151" : "#E5E7EB";
  const iconColor = isDark ? "#9CA3AF" : "#6B7280";
  const videoIconColor = isDark ? "#3B82F6" : "#2563EB";
  const playButtonBg = isDark ? "#111827" : "#1F2937";
  const deleteButtonBg = isDark ? "#DC2626" : "#EF4444";
  const emptyIconColor = isDark ? "#6B7280" : "#9CA3AF";
  const modalCloseBg = "rgba(255, 255, 255, 0.2)";

  const stopSound = async () => {
    if (soundRef.current) { 
      await soundRef.current.stopAsync().catch(()=>{}); 
      await soundRef.current.unloadAsync().catch(()=>{}); 
      soundRef.current = null; 
    }
  };

  const togglePlay = async (id: string, uri: string, isVideo?: boolean) => {
    if (isVideo) {
      // Open video in modal
      setCurrentVideoUri(uri);
      setVideoModalVisible(true);
      return;
    }

    // Audio playback
    if (playingId === id) { 
      setPlayingId(null); 
      await stopSound(); 
      return; 
    }
    await stopSound();
    
    // Set audio mode to play through speaker
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
    
    const { sound } = await Audio.Sound.createAsync({ uri });
    soundRef.current = sound;
    setPlayingId(id);
    await sound.playAsync();
    sound.setOnPlaybackStatusUpdate((status: any) => { 
      if (status.didJustFinish) { 
        setPlayingId(null); 
        stopSound(); 
      } 
    });
  };

  const closeVideoModal = () => {
    if (videoRef.current) {
      videoRef.current.stopAsync();
    }
    setVideoModalVisible(false);
    setCurrentVideoUri(null);
  };

  return (
    <View className="flex-1" style={{ paddingTop: insets.top, backgroundColor: bgColor }}>
      <FlatList
        data={recordings}
        keyExtractor={(item)=>item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16, paddingTop: 8 }}
        ListEmptyComponent={() => (
          <View className="items-center mt-24 px-6">
            <Ionicons name="mic-outline" size={36} color={emptyIconColor} />
            <Text className="mt-3 text-center" style={{ color: textSecondaryColor }}>No recordings yet. Start one in Prompter.</Text>
          </View>
        )}
        renderItem={({item}) => (
          <View className="py-4" style={{ borderBottomWidth: 1, borderBottomColor: borderColor }}>
            <View className="flex-row items-center mb-1">
              <Ionicons
                name={item.isVideo ? "videocam" : "mic"}
                size={20}
                color={item.isVideo ? videoIconColor : iconColor}
              />
              <Text className="font-semibold ml-2 flex-1" style={{ color: textColor }} numberOfLines={1}>
                {scripts[item.scriptId]?.title || "Unknown Script"}
              </Text>
            </View>
            <Text className="text-sm" style={{ color: textSecondaryColor }}>
              {new Date(item.createdAt).toLocaleString()} • {item.isVideo ? "Video" : "Audio"}
            </Text>
            <View className="flex-row space-x-3 mt-2">
              <Pressable
                className="rounded-full px-4 py-2 flex-row items-center"
                style={{ backgroundColor: playButtonBg }}
                onPress={()=>togglePlay(item.id, item.uri, item.isVideo)}
              >
                <Ionicons
                  name={item.isVideo ? "play" : (playingId===item.id ? "pause" : "play")}
                  size={16}
                  color="white"
                />
                <Text className="text-white font-medium ml-1">
                  {item.isVideo ? "Watch" : (playingId===item.id ? "Pause" : "Play")}
                </Text>
              </Pressable>
              <Pressable
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: deleteButtonBg }}
                onPress={()=>removeRecording(item.id)}
              >
                <Text className="text-white font-medium">Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      {/* Video Player Modal */}
      <Modal
        visible={videoModalVisible}
        animationType="slide"
        onRequestClose={closeVideoModal}
      >
        <View className="flex-1 bg-black">
          <View className="absolute top-0 left-0 right-0 z-10" style={{ paddingTop: insets.top + 10 }}>
            <Pressable
              className="ml-4 rounded-full p-2 self-start"
              style={{ backgroundColor: modalCloseBg }}
              onPress={closeVideoModal}
            >
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          {currentVideoUri && (
            <Video
              ref={videoRef}
              source={{ uri: currentVideoUri }}
              style={{ flex: 1 }}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
            />
          )}
        </View>
      </Modal>
    </View>
  );
}
