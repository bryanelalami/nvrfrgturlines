import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { usePreferencesStore } from "../state/preferences";

interface TeleprompterSettingsScreenProps {
  onBack: () => void;
  settings: TeleprompterSettings;
  onUpdateSettings: (settings: TeleprompterSettings) => void;
}

export interface TeleprompterSettings {
  // Camera
  frontFacingQuality: string;
  rearFacingQuality: string;
  cameraOption: string;
  enableCinematicMode: boolean;
  enableLiveStreaming: boolean;
  mirrorFrontCamera: boolean;

  // Script
  wordsPerMinute: number;
  automaticPrompterStop: string;
  adjustTeleprompterSpeed: boolean;
  pauseOnSilence: boolean;
  scriptPosition: string;

  // PIVO
  connectPivoDevice: boolean;

  // Other
  emailNotification: boolean;
  uploadsAcceleration: boolean;
  defaultVideoSpeechLanguage: string;
  speechRecognition: boolean;
  outroOfBusinessCard: boolean;
  outroPopup: boolean;
}

export const defaultSettings: TeleprompterSettings = {
  frontFacingQuality: "720",
  rearFacingQuality: "720",
  cameraOption: "Effects",
  enableCinematicMode: false,
  enableLiveStreaming: false,
  mirrorFrontCamera: false,
  wordsPerMinute: 270,
  automaticPrompterStop: "OFF",
  adjustTeleprompterSpeed: true,
  pauseOnSilence: false,
  scriptPosition: "Top Center",
  connectPivoDevice: false,
  emailNotification: true,
  uploadsAcceleration: false,
  defaultVideoSpeechLanguage: "English",
  speechRecognition: true,
  outroOfBusinessCard: false,
  outroPopup: false,
};

export default function TeleprompterSettingsScreen({
  onBack,
  settings,
  onUpdateSettings
}: TeleprompterSettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimaryColor = isDark ? "#FFFFFF" : "#000000";
  const textSecondaryColor = isDark ? "#9CA3AF" : "#6B7280";
  const sectionHeaderColor = isDark ? "#6B7280" : "#9CA3AF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const cardBgColor = isDark ? "#111827" : "#F9FAFB";
  const accentColor = "#3B82F6";
  const chevronColor = isDark ? "#9CA3AF" : "#6B7280";
  const switchTrackColorFalse = isDark ? "#4B5563" : "#D1D5DB";
  const switchTrackColorTrue = "#3B82F6";
  const switchThumbColor = "#FFFFFF";
  const switchIosBgColor = isDark ? "#4B5563" : "#D1D5DB";

  const updateSetting = <K extends keyof TeleprompterSettings>(
    key: K,
    value: TeleprompterSettings[K]
  ) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  const SettingRow = ({
    title,
    subtitle,
    value,
    onPress,
    showChevron = true
  }: {
    title: string;
    subtitle?: string;
    value?: string | number;
    onPress?: () => void;
    showChevron?: boolean;
  }) => (
    <Pressable
      onPress={onPress}
      className="py-4 px-4"
      style={({ pressed }) => ({
        opacity: pressed ? 0.7 : 1,
        borderBottomWidth: 1,
        borderBottomColor: borderColor,
      })}
      disabled={!onPress}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base" style={{ color: textPrimaryColor }}>{title}</Text>
          {subtitle && (
            <Text className="text-sm mt-1" numberOfLines={2} style={{ color: textSecondaryColor }}>
              {subtitle}
            </Text>
          )}
        </View>
        <View className="flex-row items-center gap-2 ml-4">
          {value !== undefined && (
            <Text className="text-base" style={{ color: textSecondaryColor }}>{value}</Text>
          )}
          {showChevron && <ChevronRight size={20} color={chevronColor} />}
        </View>
      </View>
    </Pressable>
  );

  const ToggleRow = ({
    title,
    subtitle,
    value,
    onValueChange
  }: {
    title: string;
    subtitle?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View className="py-4 px-4" style={{ borderBottomWidth: 1, borderBottomColor: borderColor }}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-4">
          <Text className="text-base" style={{ color: textPrimaryColor }}>{title}</Text>
          {subtitle && (
            <Text className="text-sm mt-1" numberOfLines={3} style={{ color: textSecondaryColor }}>
              {subtitle}
            </Text>
          )}
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: switchTrackColorFalse, true: switchTrackColorTrue }}
          thumbColor={switchThumbColor}
          ios_backgroundColor={switchIosBgColor}
        />
      </View>
    </View>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <View className="px-4 pt-6 pb-2">
      <Text className="text-xs font-medium uppercase tracking-wider" style={{ color: sectionHeaderColor }}>
        {title}
      </Text>
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header */}
      <View
        style={{ paddingTop: insets.top + 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: borderColor }}
      >
        <View className="flex-row items-center justify-center px-4">
          <Pressable
            onPress={onBack}
            className="absolute left-4"
            style={{ zIndex: 10 }}
          >
            <ChevronLeft size={28} color={accentColor} />
          </Pressable>
          <Text className="text-xl font-semibold" style={{ color: textPrimaryColor }}>Settings</Text>
        </View>
      </View>

      {/* Settings Content */}
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* CAMERA Section */}
        <SectionHeader title="CAMERA" />
        <View className="mx-4 rounded-2xl overflow-hidden" style={{ backgroundColor: cardBgColor }}>
          <SettingRow
            title="Front Facing Quality"
            value={settings.frontFacingQuality}
            onPress={() => {
              // TODO: Open quality picker
              console.log("Open quality picker");
            }}
          />
          <SettingRow
            title="Rear Facing Quality"
            value={settings.rearFacingQuality}
            onPress={() => {
              // TODO: Open quality picker
              console.log("Open quality picker");
            }}
          />
          <SettingRow
            title="Camera Option"
            value={settings.cameraOption}
            onPress={() => {
              // TODO: Open camera option picker
              console.log("Open camera option picker");
            }}
          />
          <ToggleRow
            title="Enable Cinematic mode"
            subtitle="A mode that uses the cinematic stabilization algorithm..."
            value={settings.enableCinematicMode}
            onValueChange={(value) => updateSetting("enableCinematicMode", value)}
          />
          <ToggleRow
            title="Enable Live Streaming"
            value={settings.enableLiveStreaming}
            onValueChange={(value) => updateSetting("enableLiveStreaming", value)}
          />
          <ToggleRow
            title="Mirror Front Camera"
            value={settings.mirrorFrontCamera}
            onValueChange={(value) => updateSetting("mirrorFrontCamera", value)}
          />
        </View>

        {/* SCRIPT Section */}
        <SectionHeader title="SCRIPT" />
        <View className="mx-4 rounded-2xl overflow-hidden" style={{ backgroundColor: cardBgColor }}>
          <SettingRow
            title="Words Per Minute"
            subtitle="Prompter scrolling speed."
            value={settings.wordsPerMinute}
            onPress={() => {
              // TODO: Open WPM picker
              console.log("Open WPM picker");
            }}
          />
          <SettingRow
            title="Automatic Prompter Stop"
            subtitle="Number of seconds after script stops scrolling when you want your video to stop"
            value={settings.automaticPrompterStop}
            onPress={() => {
              // TODO: Open auto stop picker
              console.log("Open auto stop picker");
            }}
          />
          <ToggleRow
            title="Adjust Teleprompter Speed"
            subtitle="Adjust speed for each line according to number of words"
            value={settings.adjustTeleprompterSpeed}
            onValueChange={(value) => updateSetting("adjustTeleprompterSpeed", value)}
          />
          <ToggleRow
            title="Pause On Silence"
            subtitle="Teleprompter pause automatically when no talking is detected."
            value={settings.pauseOnSilence}
            onValueChange={(value) => updateSetting("pauseOnSilence", value)}
          />
          <SettingRow
            title="Script Position"
            subtitle="Set your script position next to your camera"
            value={settings.scriptPosition}
            onPress={() => {
              // TODO: Open script position picker
              console.log("Open script position picker");
            }}
          />
        </View>

        {/* PIVO Section */}
        <SectionHeader title="PIVO" />
        <View className="mx-4 rounded-2xl overflow-hidden" style={{ backgroundColor: cardBgColor }}>
          <SettingRow
            title="Connect a Pivo Device"
            subtitle="Link your smartphone to a PIVO via Bluetooth to enable your camera to track your movements around the room with 360-degree rotation and automatic zoom for enhanced self-videography."
            onPress={() => {
              // TODO: Open PIVO connection
              console.log("Open PIVO connection");
            }}
            showChevron={true}
          />
          <SettingRow
            title="See demo video"
            onPress={() => {
              // TODO: Open demo video
              console.log("Open demo video");
            }}
            showChevron={true}
          />
        </View>

        {/* OTHER Section */}
        <SectionHeader title="OTHER" />
        <View className="mx-4 rounded-2xl overflow-hidden" style={{ backgroundColor: cardBgColor }}>
          <ToggleRow
            title="Email Notification"
            subtitle="When uploading any take an email notification will be sent to you when the process is done."
            value={settings.emailNotification}
            onValueChange={(value) => updateSetting("emailNotification", value)}
          />
          <ToggleRow
            title="Uploads acceleration"
            value={settings.uploadsAcceleration}
            onValueChange={(value) => updateSetting("uploadsAcceleration", value)}
          />
          <SettingRow
            title="Default Video Speech Language"
            subtitle="Set the default video speech language used for automatic close captions"
            value={settings.defaultVideoSpeechLanguage}
            onPress={() => {
              // TODO: Open language picker
              console.log("Open language picker");
            }}
          />
          <ToggleRow
            title="Speech Recognition"
            subtitle="Authorize BIGVU to create automatically a transcription of your narration."
            value={settings.speechRecognition}
            onValueChange={(value) => updateSetting("speechRecognition", value)}
          />
          <ToggleRow
            title="Outro of business card"
            subtitle="Add automatically business card animation when exporting any video"
            value={settings.outroOfBusinessCard}
            onValueChange={(value) => updateSetting("outroOfBusinessCard", value)}
          />
          <ToggleRow
            title="Outro Popup"
            subtitle="Do not display pop-up while exporting a video"
            value={settings.outroPopup}
            onValueChange={(value) => updateSetting("outroPopup", value)}
          />
        </View>
      </ScrollView>
    </View>
  );
}
