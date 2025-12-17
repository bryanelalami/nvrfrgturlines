import React, { useState, useRef } from "react";
import { View, Text, Pressable, ScrollView, Image, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Play, Volume2, Check } from "lucide-react-native";
import { usePreferencesStore } from "../state/preferences";
import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";

interface AIVideoScreenProps {
  route: any;
  navigation: any;
}

interface ElevenLabsVoice {
  id: string;
  name: string;
  description: string;
  previewText: string;
}

interface VoiceOption {
  id: string;
  name: string;
  gender: "male" | "female";
  accent: string;
  imageUrl: string;
  description: string;
  elevenLabsVoices: ElevenLabsVoice[];
}

const ELEVENLABS_VOICES: Record<string, ElevenLabsVoice[]> = {
  male: [
    { id: "pNInz6obpgDQGcFmaJgB", name: "Adam", description: "Deep, confident", previewText: "Hello, I'm Adam. I have a deep, confident voice perfect for professional narration." },
    { id: "VR6AewLTigWG4xSOukaG", name: "Arnold", description: "Strong, commanding", previewText: "Hi there, I'm Arnold. My voice is strong and commanding, ideal for impactful content." },
    { id: "ErXwobaYiN019PkySvjV", name: "Antoni", description: "Warm, friendly", previewText: "Hey, I'm Antoni. I bring a warm and friendly tone to every story." },
    { id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam", description: "Energetic, young", previewText: "What's up? I'm Sam, bringing energy and enthusiasm to your videos." },
  ],
  female: [
    { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", description: "Clear, articulate", previewText: "Hello, I'm Rachel. My voice is clear and articulate, perfect for any message." },
    { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella", description: "Soft, gentle", previewText: "Hi, I'm Bella. I have a soft and gentle voice that's easy to listen to." },
    { id: "MF3mGyEYCl7XYWbV9V6O", name: "Elli", description: "Upbeat, cheerful", previewText: "Hey there! I'm Elli, bringing positivity and cheer to your content." },
    { id: "ThT5KcBeYPX3keUQqHPh", name: "Sarah", description: "Professional, calm", previewText: "Hello, I'm Sarah. My professional and calm delivery works great for any topic." },
  ],
};

interface VoiceOption {
  id: string;
  name: string;
  gender: "male" | "female";
  accent: string;
  imageUrl: string;
  description: string;
  elevenLabsVoices: ElevenLabsVoice[];
  videoPrompt: string; // Detailed physical description for video generation
}

const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: "james",
    name: "James",
    gender: "male",
    accent: "American",
    imageUrl: "https://randomuser.me/api/portraits/men/32.jpg",
    description: "Professional, clear voice",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A man in his late 20s with brown hair, short beard, blue eyes, wearing a casual button-up shirt",
  },
  {
    id: "sophia",
    name: "Sophia",
    gender: "female",
    accent: "British",
    imageUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    description: "Warm, engaging tone",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her mid-20s with short blonde hair in a pixie cut, bright smile, wearing a blue sleeveless top",
  },
  {
    id: "marcus",
    name: "Marcus",
    gender: "male",
    accent: "British",
    imageUrl: "https://randomuser.me/api/portraits/men/54.jpg",
    description: "Confident, authoritative",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A Black man in his 30s with short hair, warm smile, wearing a red t-shirt",
  },
  {
    id: "emma",
    name: "Emma",
    gender: "female",
    accent: "American",
    imageUrl: "https://randomuser.me/api/portraits/women/68.jpg",
    description: "Friendly, conversational",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her mid-20s with long straight blonde hair, bright smile, wearing casual clothing",
  },
  {
    id: "david",
    name: "David",
    gender: "male",
    accent: "Australian",
    imageUrl: "https://randomuser.me/api/portraits/men/22.jpg",
    description: "Energetic, dynamic",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A man in his late 20s with medium-length brown hair, light stubble, wearing a plaid flannel shirt",
  },
  {
    id: "olivia",
    name: "Olivia",
    gender: "female",
    accent: "American",
    imageUrl: "https://randomuser.me/api/portraits/women/65.jpg",
    description: "Professional, articulate",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her late 20s with long blonde hair, professional appearance, wearing business casual attire with statement jewelry",
  },
  {
    id: "liam",
    name: "Liam",
    gender: "male",
    accent: "Irish",
    imageUrl: "https://randomuser.me/api/portraits/men/45.jpg",
    description: "Charming, storyteller",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A man in his early 30s with dark hair styled up, wearing glasses, pink collared shirt",
  },
  {
    id: "isabella",
    name: "Isabella",
    gender: "female",
    accent: "Spanish",
    imageUrl: "https://randomuser.me/api/portraits/women/12.jpg",
    description: "Expressive, passionate",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her mid-20s with long dark brown hair, warm complexion, natural smile",
  },
  {
    id: "noah",
    name: "Noah",
    gender: "male",
    accent: "Canadian",
    imageUrl: "https://randomuser.me/api/portraits/men/67.jpg",
    description: "Calm, reassuring",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "An Asian man in his mid-20s with short dark hair, friendly smile, wearing a green jacket over striped shirt",
  },
  {
    id: "ava",
    name: "Ava",
    gender: "female",
    accent: "Australian",
    imageUrl: "https://randomuser.me/api/portraits/women/23.jpg",
    description: "Upbeat, motivational",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her early 30s with long wavy blonde hair, confident smile, bright eyes",
  },
  {
    id: "ethan",
    name: "Ethan",
    gender: "male",
    accent: "American",
    imageUrl: "https://randomuser.me/api/portraits/men/18.jpg",
    description: "Young, casual tone",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A young man in his early 20s with short brown hair, clean-shaven, casual t-shirt",
  },
  {
    id: "mia",
    name: "Mia",
    gender: "female",
    accent: "British",
    imageUrl: "https://randomuser.me/api/portraits/women/54.jpg",
    description: "Sophisticated, elegant",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her late 20s with shoulder-length blonde hair, elegant appearance, warm smile",
  },
  {
    id: "lucas",
    name: "Lucas",
    gender: "male",
    accent: "Brazilian",
    imageUrl: "https://randomuser.me/api/portraits/men/83.jpg",
    description: "Vibrant, enthusiastic",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A man in his mid-20s with dark styled hair, warm complexion, clean-shaven, friendly demeanor",
  },
  {
    id: "charlotte",
    name: "Charlotte",
    gender: "female",
    accent: "French",
    imageUrl: "https://randomuser.me/api/portraits/women/76.jpg",
    description: "Refined, melodious",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her early 30s with medium-length blonde hair, sophisticated appearance, natural makeup",
  },
  {
    id: "benjamin",
    name: "Benjamin",
    gender: "male",
    accent: "German",
    imageUrl: "https://randomuser.me/api/portraits/men/91.jpg",
    description: "Precise, informative",
    elevenLabsVoices: ELEVENLABS_VOICES.male,
    videoPrompt: "A man in his early 30s with dark curly hair, professional appearance, confident expression",
  },
  {
    id: "amelia",
    name: "Amelia",
    gender: "female",
    accent: "Indian",
    imageUrl: "https://randomuser.me/api/portraits/women/89.jpg",
    description: "Clear, articulate",
    elevenLabsVoices: ELEVENLABS_VOICES.female,
    videoPrompt: "A woman in her late 20s with long dark hair, warm brown eyes, professional attire",
  },
];

export default function AIVideoScreen({ route, navigation }: AIVideoScreenProps) {
  const insets = useSafeAreaInsets();
  const { projectId, scriptText, scriptId, scriptLanguage = "en" } = route.params || {};

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "male" | "female">("all");
  const [isPlayingVoice, setIsPlayingVoice] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const voiceSheetRef = useRef<BottomSheet>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const selectedAvatarData = VOICE_OPTIONS.find((v) => v.id === selectedAvatar);

  // Theme-aware colors
  const bgColor = isDark ? "#000000" : "#F2F2F7";
  const headerBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const borderColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const filterBgInactive = isDark ? "#2C2C2E" : "#E5E5EA";
  const filterTextInactive = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const buttonDisabledBg = isDark ? "#2C2C2E" : "#E5E5EA";
  const buttonDisabledText = isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)";

  const filteredVoices = VOICE_OPTIONS.filter((voice) => {
    if (filter === "all") return true;
    return voice.gender === filter;
  });

  const handleAvatarSelect = (avatarId: string) => {
    setSelectedAvatar(avatarId);
    setSelectedVoice(null);
    voiceSheetRef.current?.expand();
  };

  const handleVoiceSelect = (voiceId: string) => {
    setSelectedVoice(voiceId);
    voiceSheetRef.current?.close();
  };

  const handlePreviewVoice = async (voice: ElevenLabsVoice) => {
    try {
      setIsPlayingVoice(voice.id);

      // Stop any currently playing sound
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      // Set audio mode
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

      // Generate and play voice sample
      const fileUri = FileSystem.documentDirectory + `voice-${voice.id}.mp3`;
      const apiUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voice.id}?output_format=mp3_44100_128`;

      // Use fetch for the TTS API
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "xi-api-key": process.env.EXPO_PUBLIC_VIBECODE_ELEVENLABS_API_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: voice.previewText,
          model_id: "eleven_flash_v2_5",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate voice");
      }

      const blob = await response.blob();
      const reader = new FileReader();

      reader.onloadend = async () => {
        const base64 = String(reader.result).split(',')[1];
        await FileSystem.writeAsStringAsync(fileUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const { sound } = await Audio.Sound.createAsync({ uri: fileUri }, { shouldPlay: true });
        soundRef.current = sound;

        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            setIsPlayingVoice(null);
          }
        });
      };

      reader.readAsDataURL(blob);
    } catch (error) {
      console.error("Error playing voice:", error);
      setIsPlayingVoice(null);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedAvatar || !selectedVoice || !scriptText) return;

    // Get avatar and voice names for display
    const avatar = VOICE_OPTIONS.find((a) => a.id === selectedAvatar);
    const voice = avatar?.elevenLabsVoices.find((v) => v.id === selectedVoice);

    if (!avatar || !voice) return;

    // Map language codes to language names for the prompt
    const languageNames: Record<string, string> = {
      en: "English",
      es: "Spanish",
      fr: "French",
      de: "German",
      it: "Italian",
      pt: "Portuguese",
      zh: "Chinese",
      ja: "Japanese",
      ko: "Korean",
      ar: "Arabic",
    };

    const languageName = languageNames[scriptLanguage] || "English";

    // Create realistic portrait-mode video prompt with detailed physical description
    // DO NOT include the script text - Sora will generate realistic video of the person speaking
    const videoPrompt = `${avatar.videoPrompt} speaking ${languageName} directly to camera in portrait mode (9:16 aspect ratio). Professional natural lighting. Shot from chest up, centered in frame. The person is making direct eye contact with camera while speaking naturally, with authentic facial expressions and subtle hand gestures. Clean, slightly blurred background. Shot on professional camera with shallow depth of field (f/2.8). Realistic, unfiltered video like real footage captured on iPhone or professional camera. Natural skin tones, no filters, no effects. The person speaks clearly and naturally in ${languageName} with genuine emotion and engagement, like a real content creator talking to their audience.`;

    // Navigate to generation screen
    navigation.navigate("AIVideoGeneration", {
      prompt: videoPrompt,
      voiceId: selectedVoice,
      scriptText,
      avatarName: avatar.name,
      voiceName: voice.name,
      scriptId,
      scriptLanguage,
    });
  };

  return (
    <View className="flex-1" style={{ paddingTop: insets.top, backgroundColor: bgColor }}>
      {/* Header */}
      <View className="px-4 py-4 border-b" style={{ borderBottomColor: borderColor, backgroundColor: headerBg }}>
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => navigation.goBack()}
            className="flex-row items-center"
          >
            <ChevronLeft size={28} color="#3B82F6" />
          </Pressable>
          <Text className="text-xl font-bold" style={{ color: textPrimary }}>AI Video</Text>
          <View style={{ width: 28 }} />
        </View>
      </View>

      {/* Title and Description */}
      <View className="px-6 py-6">
        <Text className="text-2xl font-bold mb-2" style={{ color: textPrimary }}>
          Choose Your Voice
        </Text>
        <Text className="text-base" style={{ color: textSecondary }}>
          Select an AI avatar to narrate your script
        </Text>
      </View>

      {/* Gender Filter */}
      <View className="px-6 mb-4">
        <View className="flex-row gap-3">
          <Pressable
            onPress={() => setFilter("all")}
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: filter === "all" ? "#3B82F6" : filterBgInactive }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: filter === "all" ? "#FFFFFF" : filterTextInactive }}
            >
              All
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter("male")}
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: filter === "male" ? "#3B82F6" : filterBgInactive }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: filter === "male" ? "#FFFFFF" : filterTextInactive }}
            >
              Male
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter("female")}
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: filter === "female" ? "#3B82F6" : filterBgInactive }}
          >
            <Text
              className="text-sm font-medium"
              style={{ color: filter === "female" ? "#FFFFFF" : filterTextInactive }}
            >
              Female
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Voice Options Grid */}
      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="flex-row flex-wrap" style={{ gap: 8 }}>
          {filteredVoices.map((avatar) => (
            <Pressable
              key={avatar.id}
              onPress={() => handleAvatarSelect(avatar.id)}
              style={{ width: "31.5%" }}
            >
              <View
                className="rounded-xl overflow-hidden"
                style={{
                  backgroundColor: cardBg,
                  borderWidth: selectedAvatar === avatar.id ? 2 : 1,
                  borderColor: selectedAvatar === avatar.id ? "#3B82F6" : borderColor,
                }}
              >
                {/* Avatar Image */}
                <View className="relative">
                  <Image
                    source={{ uri: avatar.imageUrl }}
                    style={{
                      width: "100%",
                      height: 110,
                      resizeMode: "cover",
                    }}
                  />

                  {/* Selected Badge */}
                  {selectedAvatar === avatar.id && (
                    <View className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 items-center justify-center">
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                </View>

                {/* Avatar Info */}
                <View className="p-2">
                  <Text className="text-xs font-semibold mb-0.5" style={{ color: textPrimary }} numberOfLines={1}>
                    {avatar.name}
                  </Text>
                  <Text className="text-[10px]" style={{ color: textSecondary }} numberOfLines={1}>
                    {avatar.accent}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Action Button */}
      <View
        className="absolute bottom-0 left-0 right-0 px-6 border-t"
        style={{
          paddingBottom: insets.bottom + 16,
          paddingTop: 16,
          backgroundColor: bgColor,
          borderTopColor: borderColor,
        }}
      >
        <Pressable
          onPress={handleGenerateVideo}
          disabled={!selectedVoice || isGenerating}
          className="rounded-full py-4 items-center"
          style={{ backgroundColor: selectedVoice && !isGenerating ? "#3B82F6" : buttonDisabledBg }}
        >
          {isGenerating ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              className="text-base font-semibold"
              style={{ color: selectedVoice ? "#FFFFFF" : buttonDisabledText }}
            >
              Generate AI Video
            </Text>
          )}
        </Pressable>
      </View>

      {/* Voice Selection Bottom Sheet */}
      <BottomSheet
        ref={voiceSheetRef}
        index={-1}
        snapPoints={["75%"]}
        enablePanDownToClose
        backdropComponent={(props) => (
          <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} />
        )}
        backgroundStyle={{ backgroundColor: headerBg }}
        handleIndicatorStyle={{ backgroundColor: textSecondary }}
      >
        <BottomSheetView style={{ flex: 1, padding: 20 }}>
          {/* Sheet Header */}
          <View className="mb-4">
            <Text className="text-xl font-bold mb-1" style={{ color: textPrimary }}>
              Choose Voice
            </Text>
            <Text className="text-sm" style={{ color: textSecondary }}>
              Select a voice for {selectedAvatarData?.name}
            </Text>
          </View>

          {/* Voice Options */}
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ gap: 12 }}>
              {selectedAvatarData?.elevenLabsVoices.map((voice) => (
                <Pressable
                  key={voice.id}
                  onPress={() => handleVoiceSelect(voice.id)}
                  className="rounded-xl overflow-hidden"
                  style={{
                    backgroundColor: cardBg,
                    borderWidth: selectedVoice === voice.id ? 2 : 1,
                    borderColor: selectedVoice === voice.id ? "#3B82F6" : borderColor,
                  }}
                >
                  <View className="p-4">
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-1">
                        <Text className="text-base font-semibold mb-1" style={{ color: textPrimary }}>
                          {voice.name}
                        </Text>
                        <Text className="text-sm" style={{ color: textSecondary }}>
                          {voice.description}
                        </Text>
                      </View>

                      {/* Preview Button */}
                      <Pressable
                        onPress={() => handlePreviewVoice(voice)}
                        className="w-10 h-10 rounded-full items-center justify-center ml-3"
                        style={{ backgroundColor: isDark ? "#2C2C2E" : "#E5E5EA" }}
                        disabled={isPlayingVoice === voice.id}
                      >
                        {isPlayingVoice === voice.id ? (
                          <ActivityIndicator size="small" color={textPrimary} />
                        ) : (
                          <Volume2 size={18} color={textPrimary} />
                        )}
                      </Pressable>
                    </View>

                    {/* Selected Indicator */}
                    {selectedVoice === voice.id && (
                      <View className="flex-row items-center mt-2 pt-2" style={{ borderTopWidth: 1, borderTopColor: borderColor }}>
                        <Check size={16} color="#3B82F6" strokeWidth={3} />
                        <Text className="text-sm ml-2" style={{ color: "#3B82F6", fontWeight: "600" }}>
                          Selected
                        </Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}
