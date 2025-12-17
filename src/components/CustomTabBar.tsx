import React, { useState } from "react";
import { View, Text, Pressable, TextInput, Animated, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Search, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { usePreferencesStore } from "../state/preferences";

interface CustomTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
}

export default function CustomTabBar({
  state,
  descriptors,
  navigation,
  onSearchChange,
  searchQuery = "",
}: CustomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [isSearchMode, setIsSearchMode] = useState(false);
  const searchAnimation = React.useRef(new Animated.Value(0)).current;

  // Theme
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const bgColor = isDark ? "rgba(0, 0, 0, 0.8)" : "rgba(255, 255, 255, 0.8)";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const placeholderColor = isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)";
  const inputBg = isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light";

  const toggleSearchMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isSearchMode) {
      // Exit search mode
      Animated.timing(searchAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        setIsSearchMode(false);
        onSearchChange?.("");
      });
    } else {
      // Enter search mode
      setIsSearchMode(true);
      Animated.timing(searchAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const searchBarWidth = searchAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "85%"],
  });

  const searchBarOpacity = searchAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const tabsOpacity = searchAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const isProjectsTab = state.index === 0;

  return (
    <BlurView
      intensity={80}
      tint={blurTint}
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: bgColor,
        borderTopWidth: 0.5,
        borderTopColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
        paddingBottom: insets.bottom,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 8,
          minHeight: 49,
        }}
      >
        {/* Tab buttons - fade out during search */}
        <Animated.View
          style={{
            flexDirection: "row",
            flex: 1,
            opacity: tabsOpacity,
            pointerEvents: isSearchMode ? "none" : "auto",
          }}
        >
          {state.routes.map((route: any, index: number) => {
            const { options } = descriptors[route.key];
            const label = options.title || route.name;
            const isFocused = state.index === index;

            const onPress = () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const iconConfig = options.tabBarIcon ? options.tabBarIcon() : null;

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 8,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View style={{ alignItems: "center" }}>
                  {/* SF Symbol icon rendering would go here */}
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 4,
                    }}
                  >
                    {/* Placeholder for SF Symbol */}
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: isFocused ? "#007AFF" : textSecondary,
                      }}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      color: isFocused ? "#007AFF" : textSecondary,
                      fontWeight: isFocused ? "600" : "400",
                    }}
                  >
                    {label}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </Animated.View>

        {/* Search bar - slides in during search mode */}
        {isSearchMode && (
          <Animated.View
            style={{
              position: "absolute",
              left: 16,
              right: 80,
              opacity: searchBarOpacity,
              width: searchBarWidth,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: inputBg,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Search size={18} color={textSecondary} strokeWidth={2} />
              <TextInput
                value={searchQuery}
                onChangeText={onSearchChange}
                placeholder="Search"
                placeholderTextColor={placeholderColor}
                autoFocus
                style={{
                  flex: 1,
                  marginLeft: 8,
                  fontSize: 16,
                  color: textPrimary,
                }}
              />
              {searchQuery.length > 0 && (
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onSearchChange?.("");
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: textSecondary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <X size={12} color={bgColor} strokeWidth={2.5} />
                  </View>
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}

        {/* Search button - always visible on Projects tab */}
        {isProjectsTab && (
          <Pressable
            onPress={toggleSearchMode}
            style={({ pressed }) => ({
              position: "absolute",
              right: 16,
              width: 60,
              height: 40,
              borderRadius: 20,
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)",
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.6 : 1,
              // Liquid glass effect
              shadowColor: isDark ? "#FFFFFF" : "#000000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            })}
          >
            <BlurView
              intensity={40}
              tint={blurTint}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {isSearchMode ? (
                <X size={24} color={textPrimary} strokeWidth={2.5} />
              ) : (
                <Search size={24} color={textPrimary} strokeWidth={2} />
              )}
            </BlurView>
          </Pressable>
        )}
      </View>
    </BlurView>
  );
}
