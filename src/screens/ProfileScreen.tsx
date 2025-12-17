import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, Image, Alert, ActionSheetIOS, Switch, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { User, Video, Clock, FileText, Crown, Camera, Moon, Sun, Edit, Play, LogOut } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { useOnboardingStore } from "../state/onboarding";
import { useAuthStore } from "../state/auth";
import { LiquidGlassTheme } from "../theme/liquidGlass";
import OnboardingScreen from "./OnboardingScreen";

export default function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();

  // Get auth state
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Get real data from library store
  const scripts = useLibraryStore((s) => s.scripts);
  const recordings = useLibraryStore((s) => s.recordings);

  // Get theme and profile picture
  const colorScheme = usePreferencesStore((s) => s.colorScheme);
  const setColorScheme = usePreferencesStore((s) => s.setColorScheme);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";
  const profilePictureUri = usePreferencesStore((s) => s.profilePictureUri);
  const setProfilePicture = usePreferencesStore((s) => s.setProfilePicture);

  // Onboarding control
  const setHasSeenOnboarding = useOnboardingStore((s) => s.setHasSeenOnboarding);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Calculate real stats
  const stats = useMemo(() => {
    const scriptCount = Object.keys(scripts).length;
    const recordingCount = Object.keys(recordings).length;

    // Calculate total time in milliseconds
    const totalMs = Object.values(recordings).reduce((sum, rec) => sum + (rec.durationMs || 0), 0);

    // Convert to hours and minutes
    const totalMinutes = Math.floor(totalMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    // Format time string
    let timeString = "0m";
    if (hours > 0 && minutes > 0) {
      timeString = `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      timeString = `${hours}h`;
    } else if (minutes > 0) {
      timeString = `${minutes}m`;
    }

    return {
      videos: recordingCount,
      scripts: scriptCount,
      time: timeString,
    };
  }, [scripts, recordings]);

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBg = isDark ? "#1C1C1E" : "#F2F2F7";
  const separatorColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;
  const headerBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";

  // Handle profile picture selection
  const handleProfilePicturePress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ["Cancel", "Take Photo", "Choose from Library", "Remove Photo"],
        destructiveButtonIndex: profilePictureUri ? 3 : undefined,
        cancelButtonIndex: 0,
        userInterfaceStyle: isDark ? "dark" : "light",
      },
      async (buttonIndex) => {
        if (buttonIndex === 1) {
          // Take Photo
          await handleTakePhoto();
        } else if (buttonIndex === 2) {
          // Choose from Library
          await handleChooseFromLibrary();
        } else if (buttonIndex === 3 && profilePictureUri) {
          // Remove Photo
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setProfilePicture(null);
        }
      }
    );
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Camera permission is required to take photos.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images" as any,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setProfilePicture(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const handleChooseFromLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Photo library permission is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images" as any,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setProfilePicture(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error choosing from library:", error);
      Alert.alert("Error", "Failed to choose photo. Please try again.");
    }
  };

  // Handle theme toggle
  const handleThemeToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // When toggle is on (true), use dark mode
    // When toggle is off (false), use light mode
    setColorScheme(value ? "dark" : "light");
  };

  // Handle watch onboarding
  const handleWatchOnboarding = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowOnboarding(true);
  };

  // Handle logout
  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              // Navigate to auth screen or home
              navigation.navigate("Auth");
            } catch (error) {
              Alert.alert("Error", "Failed to log out. Please try again.");
            }
          },
        },
      ]
    );
  };

  // If not logged in, show login button
  if (!user) {
    return (
      <View className="flex-1" style={{ backgroundColor: bgColor }}>
        <BlurView
          intensity={60}
          tint={blurTint}
          style={{
            paddingTop: insets.top + 12,
            backgroundColor: headerBg,
            borderBottomWidth: 1,
            borderBottomColor: cardBorder,
          }}
        >
          <View className="px-6 pb-4">
            <View className="flex-row items-center justify-center">
              <Text
                className="font-semibold"
                style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
              >
                Profile
              </Text>
            </View>
          </View>
        </BlurView>

        <View className="flex-1 items-center justify-center px-6">
          <View
            className="w-28 h-28 rounded-2xl items-center justify-center mb-4"
            style={{ backgroundColor: "rgba(0, 122, 255, 0.2)" }}
          >
            <User size={48} color="#007AFF" strokeWidth={2} />
          </View>
          <Text
            className="font-bold mb-2 text-center"
            style={{ fontSize: 28, color: textPrimary }}
          >
            Sign in to continue
          </Text>
          <Text
            className="mb-8 text-center"
            style={{ fontSize: 16, color: textSecondary }}
          >
            Create an account or sign in to sync your data across devices
          </Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              navigation.navigate("Auth");
            }}
            className="rounded-2xl overflow-hidden"
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View
              className="px-12 py-4 rounded-2xl"
              style={{ backgroundColor: "#007AFF" }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 17, color: "#FFFFFF" }}
              >
                Sign In
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header with Liquid Glass */}
      <BlurView
        intensity={60}
        tint={blurTint}
        style={{
          paddingTop: insets.top + 12,
          backgroundColor: headerBg,
          borderBottomWidth: 1,
          borderBottomColor: cardBorder,
        }}
      >
        <View className="px-6 pb-4">
          <View className="flex-row items-center justify-center">
            {/* Centered title */}
            <Text
              className="font-semibold"
              style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
            >
              Profile
            </Text>
          </View>
        </View>
      </BlurView>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View className="px-6 pt-8 pb-8">
          <View className="items-center">
            <Pressable
              onPress={handleProfilePicturePress}
              style={({ pressed }) => ({
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <View
                className="w-28 h-28 rounded-2xl items-center justify-center mb-4 overflow-hidden"
                style={{
                  backgroundColor: "rgba(0, 122, 255, 0.2)",
                }}
              >
                {profilePictureUri ? (
                  <Image
                    source={{ uri: profilePictureUri }}
                    className="w-full h-full"
                    style={{ resizeMode: "cover" }}
                  />
                ) : (
                  <User size={48} color="#007AFF" strokeWidth={2} />
                )}
                {/* Edit/Camera overlay icon */}
                <View
                  className="absolute w-10 h-10 rounded-full items-center justify-center"
                  style={{
                    bottom: -4,
                    right: -4,
                    backgroundColor: "#007AFF",
                    borderWidth: 3,
                    borderColor: bgColor,
                    shadowColor: "#000000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.25,
                    shadowRadius: 3.84,
                    elevation: 5,
                  }}
                >
                  {profilePictureUri ? (
                    <Edit size={18} color="#FFFFFF" strokeWidth={2.5} />
                  ) : (
                    <Camera size={18} color="#FFFFFF" strokeWidth={2.5} />
                  )}
                </View>
              </View>
            </Pressable>
            <Text
              className="font-bold mb-1"
              style={{ fontSize: 28, color: textPrimary }}
            >
              {user?.name || "User"}
            </Text>
            <Text
              style={{
                color: textSecondary,
                fontSize: 16,
              }}
            >
              {user?.emailVerified ? "Verified Member" : "Member"}
            </Text>
          </View>
        </View>

        {/* Stats Cards */}
        <View className="px-6 mb-6">
          <View className="flex-row" style={{ gap: 12 }}>
            <View
              className="flex-1 rounded-2xl p-4"
              style={{ backgroundColor: cardBg }}
            >
              <Video size={24} color="#007AFF" strokeWidth={2} />
              <Text
                className="font-bold mt-2"
                style={{ fontSize: 24, color: textPrimary }}
              >
                {stats.videos}
              </Text>
              <Text style={{ fontSize: 13, color: textSecondary }}>
                Videos
              </Text>
            </View>
            <View
              className="flex-1 rounded-2xl p-4"
              style={{ backgroundColor: cardBg }}
            >
              <FileText size={24} color="#34C759" strokeWidth={2} />
              <Text
                className="font-bold mt-2"
                style={{ fontSize: 24, color: textPrimary }}
              >
                {stats.scripts}
              </Text>
              <Text style={{ fontSize: 13, color: textSecondary }}>
                Scripts
              </Text>
            </View>
            <View
              className="flex-1 rounded-2xl p-4"
              style={{ backgroundColor: cardBg }}
            >
              <Clock size={24} color="#FF9500" strokeWidth={2} />
              <Text
                className="font-bold mt-2"
                style={{ fontSize: 24, color: textPrimary }}
              >
                {stats.time}
              </Text>
              <Text style={{ fontSize: 13, color: textSecondary }}>
                Total Time
              </Text>
            </View>
          </View>
        </View>

        {/* Settings Section */}
        <View className="px-6 mb-6">
          <Text
            className="font-semibold mb-3 px-2"
            style={{ fontSize: 20, color: textPrimary }}
          >
            Settings
          </Text>

          <View
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: cardBg }}
          >
            {/* Watch Onboarding Button */}
            <Pressable
              onPress={handleWatchOnboarding}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <View className="p-5 flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{
                      backgroundColor: "rgba(0, 122, 255, 0.15)",
                    }}
                  >
                    <Play size={20} color="#007AFF" strokeWidth={2} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="font-medium mb-1"
                      style={{ fontSize: 17, color: textPrimary }}
                    >
                      Watch Tutorial
                    </Text>
                    <Text style={{ fontSize: 13, color: textSecondary }}>
                      Learn how to use the app
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>

            <View style={{ height: 1, backgroundColor: separatorColor }} />

            {/* Dark Mode Toggle */}
            <View className="p-5 flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(0, 122, 255, 0.15)"
                      : "rgba(255, 204, 0, 0.15)",
                  }}
                >
                  {isDark ? (
                    <Moon size={20} color="#007AFF" strokeWidth={2} />
                  ) : (
                    <Sun size={20} color="#FFCC00" strokeWidth={2} />
                  )}
                </View>
                <View className="flex-1">
                  <Text
                    className="font-medium mb-1"
                    style={{ fontSize: 17, color: textPrimary }}
                  >
                    Dark Mode
                  </Text>
                  <Text style={{ fontSize: 13, color: textSecondary }}>
                    {colorScheme === "auto"
                      ? "Following system settings"
                      : colorScheme === "dark"
                      ? "Always dark"
                      : "Always light"}
                  </Text>
                </View>
              </View>
              <Switch
                value={colorScheme === "dark" || (colorScheme === "auto" && isDark)}
                onValueChange={handleThemeToggle}
                trackColor={{
                  false: isDark ? "#39393D" : "#E9E9EA",
                  true: "#34C759",
                }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={isDark ? "#39393D" : "#E9E9EA"}
              />
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View className="px-6">
          <Text
            className="font-semibold mb-3 px-2 mt-4"
            style={{ fontSize: 20, color: textPrimary }}
          >
            Account
          </Text>

          <View
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: cardBg }}
          >
            {/* Account Item */}
            <View className="p-5">
              <Text
                className="font-medium mb-1"
                style={{ fontSize: 17, color: textPrimary }}
              >
                Email
              </Text>
              <Text style={{ fontSize: 14, color: textSecondary }}>
                {user?.email || "No email"}
              </Text>
            </View>

            <View style={{ height: 1, backgroundColor: separatorColor }} />

            {/* Subscription */}
            <View className="p-5">
              <Text
                className="font-medium mb-1"
                style={{ fontSize: 17, color: textPrimary }}
              >
                Subscription
              </Text>
              <Text style={{ fontSize: 14, color: textSecondary }}>
                Pro Plan - Active
              </Text>
            </View>

            <View style={{ height: 1, backgroundColor: separatorColor }} />

            {/* Version */}
            <View className="p-5">
              <Text
                className="font-medium mb-1"
                style={{ fontSize: 17, color: textPrimary }}
              >
                Version
              </Text>
              <Text style={{ fontSize: 14, color: textSecondary }}>
                1.0.0
              </Text>
            </View>
          </View>

          {/* Log Out Button */}
          <View className="px-6 mt-6">
            <Pressable
              onPress={handleLogout}
              className="rounded-2xl overflow-hidden"
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <View
                className="p-5 flex-row items-center justify-center"
                style={{
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: separatorColor,
                }}
              >
                <LogOut size={20} color="#FF3B30" strokeWidth={2} />
                <Text
                  className="font-semibold ml-2"
                  style={{ fontSize: 17, color: "#FF3B30" }}
                >
                  Log Out
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Upgrade Plan Button */}
          <View className="px-6 mt-4" style={{ paddingBottom: insets.bottom + 20 }}>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate("Paywall");
              }}
              className="rounded-2xl overflow-hidden"
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <View
                className="p-5 flex-row items-center justify-between"
                style={{
                  backgroundColor: "#F97316",
                  shadowColor: "#F97316",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                  >
                    <Crown size={24} color="#FFFFFF" strokeWidth={2} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="font-bold mb-1"
                      style={{ fontSize: 18, color: "#FFFFFF" }}
                    >
                      Upgrade to Pro
                    </Text>
                    <Text
                      style={{
                        color: "rgba(255, 255, 255, 0.8)",
                        fontSize: 14,
                      }}
                    >
                      Unlock all premium features
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Onboarding Modal */}
      <Modal
        visible={showOnboarding}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowOnboarding(false)}
      >
        <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
      </Modal>
    </View>
  );
}
