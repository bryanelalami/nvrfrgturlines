import React, { useState, useEffect } from "react";
import { View, Text, Pressable, ScrollView, Image, Modal, TextInput, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { ChevronLeft, Video, Check, Trash2, X } from "lucide-react-native";
import * as Haptics from 'expo-haptics';
import * as ContextMenu from "zeego/context-menu";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import TeleprompterScreen from "./TeleprompterScreen";

interface TakesScreenProps {
  route: any;
  navigation: any;
}

export default function TakesScreen({ route, navigation }: TakesScreenProps) {
  const insets = useSafeAreaInsets();
  const { projectId } = route.params || {};

  const scripts = useLibraryStore((s) => s.scripts);
  const recordings = useLibraryStore((s) => s.recordings);
  const getRecordingsByScript = useLibraryStore((s) => s.getRecordingsByScript);
  const renameTake = useLibraryStore((s) => s.renameTake);
  const removeRecording = useLibraryStore((s) => s.removeRecording);

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Tab bar visibility is now managed centrally in App.tsx screenListeners
  // The tab bar will be hidden automatically when Takes screen is focused

  // Dynamic theme colors
  const bgColor = isDark ? "#1C1C1E" : "#FFFFFF";
  const headerBg = isDark ? "#1C1C1E" : "#F9FAFB";
  const headerBorder = isDark ? "#334155" : "#E5E7EB";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#CBD5E1" : "#6B7280";
  const cardOverlay = isDark ? "rgba(0, 0, 0, 0.8)" : "rgba(255, 255, 255, 0.9)";
  const modalBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const modalBorder = isDark ? "#334155" : "#E5E7EB";
  const inputBg = isDark ? "#334155" : "#F3F4F6";
  const inputText = isDark ? "#FFFFFF" : "#000000";
  const inputPlaceholder = isDark ? "#64748B" : "#9CA3AF";
  const modalOverlayBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(0, 0, 0, 0.3)";
  const videoPlaceholderBg = isDark ? "#374151" : "#E5E7EB";
  const videoPlaceholderIcon = isDark ? "#9CA3AF" : "#6B7280";

  const [showTeleprompter, setShowTeleprompter] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const project = projectId ? scripts[projectId] : null;

  // Use recordings as a dependency to ensure re-render when takes are deleted
  const takes = React.useMemo(() => {
    return projectId ? getRecordingsByScript(projectId) : [];
  }, [projectId, recordings, getRecordingsByScript, refreshKey]);

  // Take menu state
  const [selectedTakeId, setSelectedTakeId] = useState<string | null>(null);
  const [showRenameTakeModal, setShowRenameTakeModal] = useState(false);
  const [newTakeName, setNewTakeName] = useState("");

  // Multi-select mode state
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedTakes, setSelectedTakes] = useState<Set<string>>(new Set());

  // Force refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey((prev) => prev + 1);
    }, [])
  );

  const handleRenameTake = () => {
    if (newTakeName.trim() && selectedTakeId) {
      renameTake(selectedTakeId, newTakeName.trim());
      setShowRenameTakeModal(false);
      setSelectedTakeId(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleDeleteTake = (takeId: string) => {
    Alert.alert(
      "Delete Take",
      "Are you sure you want to delete this take? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeRecording(takeId);
            setSelectedTakeId(null);
            setRefreshKey((prev) => prev + 1);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleLongPress = (takeId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSelectionMode(true);
    const newSelected = new Set<string>();
    newSelected.add(takeId);
    setSelectedTakes(newSelected);
  };

  const toggleTakeSelection = (takeId: string) => {
    const newSelected = new Set(selectedTakes);
    if (newSelected.has(takeId)) {
      newSelected.delete(takeId);
    } else {
      newSelected.add(takeId);
    }
    setSelectedTakes(newSelected);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Exit selection mode if no takes are selected
    if (newSelected.size === 0) {
      setIsSelectionMode(false);
    }
  };

  const handleDeleteSelected = () => {
    const count = selectedTakes.size;
    Alert.alert(
      "Delete Takes",
      `Are you sure you want to delete ${count} take${count > 1 ? 's' : ''}? This action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            selectedTakes.forEach(takeId => {
              removeRecording(takeId);
            });
            setSelectedTakes(new Set());
            setIsSelectionMode(false);
            setRefreshKey((prev) => prev + 1);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedTakes(new Set());
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  if (!project) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: bgColor }}>
        <Text style={{ color: textPrimary }}>Project not found</Text>
      </View>
    );
  }

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const formatDateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const month = date.toLocaleDateString("en-US", { month: "short" });
    const day = date.getDate();
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const time = `${hours}:${String(minutes).padStart(2, "0")}`;

    return {
      date: `${month} ${day}, ${year}`,
      time,
    };
  };

  if (showTeleprompter) {
    return (
      <TeleprompterScreen
        script={project.script}
        scriptId={projectId}
        onBack={() => setShowTeleprompter(false)}
        navigation={navigation}
      />
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Header */}
      <View
        className="border-b"
        style={{
          paddingTop: insets.top + 12,
          paddingBottom: 12,
          backgroundColor: headerBg,
          borderBottomColor: headerBorder,
        }}
      >
        <View className="flex-row items-center justify-between px-4">
          {/* Back Button & Title */}
          <View className="flex-1 flex-row items-center">
            <Pressable
              onPress={() => {
                if (isSelectionMode) {
                  exitSelectionMode();
                } else {
                  navigation.goBack();
                }
              }}
              className="mr-3"
            >
              {isSelectionMode ? (
                <X size={28} color={textPrimary} />
              ) : (
                <ChevronLeft size={28} color={textPrimary} />
              )}
            </Pressable>
            <View className="flex-1">
              {isSelectionMode ? (
                <Text className="text-lg font-semibold" style={{ color: textPrimary }}>
                  {selectedTakes.size} Selected
                </Text>
              ) : (
                <Text className="text-lg font-semibold" numberOfLines={1} style={{ color: textPrimary }}>
                  {project.title}
                </Text>
              )}
            </View>
          </View>

          {/* Right Side - Script Link or Delete Button */}
          {isSelectionMode ? (
            <Pressable
              onPress={handleDeleteSelected}
              disabled={selectedTakes.size === 0}
              className="flex-row items-center px-3 py-2 rounded-lg"
              style={({ pressed }) => ({
                opacity: selectedTakes.size === 0 ? 0.4 : (pressed ? 0.6 : 1),
                backgroundColor: '#FF3B30',
              })}
            >
              <Trash2 size={18} color="#FFFFFF" />
              <Text className="text-base font-semibold ml-2" style={{ color: "#FFFFFF" }}>
                Delete
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.navigate("ProjectDetail", { projectId })}
            >
              <Text className="text-base font-medium" style={{ color: "#007AFF" }}>Script</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: insets.bottom + 140 }}>
        {takes.map((take, index) => {
          const { date, time } = formatDateTime(take.createdAt);
          const takeNumber = takes.length - index;
          const displayName = take.customName || `Take ${takeNumber}`;
          const isSelected = selectedTakes.has(take.id);

          return (
            <View key={take.id} className="px-6 pt-8">
              {/* Take Title */}
              <View className="mb-6">
                <Text className="text-4xl font-bold" style={{ color: textPrimary }}>
                  {displayName}
                </Text>
              </View>

              {/* Video Thumbnail Card */}
              <ContextMenu.Root>
                <ContextMenu.Trigger>
                  <Pressable
                    className="rounded-2xl overflow-hidden mb-6"
                    onPress={() => {
                      if (isSelectionMode) {
                        toggleTakeSelection(take.id);
                      } else {
                        navigation.navigate("VideoEditor", { takeId: take.id, projectId });
                      }
                    }}
                    onLongPress={() => {
                      if (!isSelectionMode) {
                        handleLongPress(take.id);
                      }
                    }}
                  >
                    {take.thumbnailUri ? (
                      <Image
                        source={{ uri: take.thumbnailUri }}
                        className="w-full aspect-video"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-full aspect-video items-center justify-center" style={{ backgroundColor: videoPlaceholderBg }}>
                        <Video size={48} color={videoPlaceholderIcon} />
                      </View>
                    )}

                    {/* Selection Indicator - Top Right */}
                    {isSelectionMode && (
                      <View
                        className="absolute top-3 right-3 rounded-full items-center justify-center"
                        style={{
                          width: 32,
                          height: 32,
                          backgroundColor: isSelected ? '#007AFF' : 'rgba(255, 255, 255, 0.3)',
                          borderWidth: isSelected ? 0 : 2,
                          borderColor: '#FFFFFF',
                        }}
                      >
                        {isSelected && <Check size={20} color="#FFFFFF" strokeWidth={3} />}
                      </View>
                    )}

                    {/* Duration Badge - Top Left */}
                    <View className="absolute top-3 left-3 px-2.5 py-1.5 rounded-lg" style={{ backgroundColor: cardOverlay }}>
                      <Text className="text-sm font-medium" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>
                        {formatDuration(take.durationMs)}
                      </Text>
                    </View>

                    {/* Date & Time - Bottom */}
                    <View className="absolute bottom-0 left-0 right-0 px-3 py-2.5 flex-row items-center justify-between" style={{ backgroundColor: cardOverlay }}>
                      <Text className="text-base font-normal" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>{date}</Text>
                      <Text className="text-base font-normal" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>{time}</Text>
                    </View>

                    {/* Selection Overlay */}
                    {isSelected && (
                      <View
                        className="absolute inset-0"
                        style={{
                          backgroundColor: 'rgba(0, 122, 255, 0.2)',
                          borderWidth: 3,
                          borderColor: '#007AFF',
                          borderRadius: 16,
                        }}
                      />
                    )}
                  </Pressable>
                </ContextMenu.Trigger>

                {!isSelectionMode && (
                  <ContextMenu.Content>
                    <ContextMenu.Item
                      key="edit-name"
                      onSelect={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSelectedTakeId(take.id);
                        setNewTakeName(displayName);
                        setShowRenameTakeModal(true);
                      }}
                    >
                      <ContextMenu.ItemTitle>Edit Take Name</ContextMenu.ItemTitle>
                      <ContextMenu.ItemIcon ios={{ name: 'pencil' }} />
                    </ContextMenu.Item>

                    <ContextMenu.Separator />

                    <ContextMenu.Item
                      key="delete"
                      destructive
                      onSelect={() => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                        handleDeleteTake(take.id);
                      }}
                    >
                      <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
                      <ContextMenu.ItemIcon ios={{ name: 'trash' }} />
                    </ContextMenu.Item>
                  </ContextMenu.Content>
                )}
              </ContextMenu.Root>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Record Button - Bottom Center */}
      {!isSelectionMode && (
        <View
          className="absolute left-0 right-0 items-center"
          style={{ bottom: insets.bottom + 100 }}
          pointerEvents="box-none"
        >
          <Pressable
            onPress={() => {
              console.log("[TakesScreen] Record button pressed, projectId:", projectId);
              console.log("[TakesScreen] Project:", project?.title);
              console.log("[TakesScreen] Script exists:", !!project?.script);
              setShowTeleprompter(true);
            }}
            className="rounded-full items-center justify-center"
            style={{
              width: 72,
              height: 72,
              backgroundColor: "#007AFF",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Video size={36} color="#FFFFFF" />
          </Pressable>
        </View>
      )}

      {/* Rename Take Modal */}
      <Modal
        visible={showRenameTakeModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRenameTakeModal(false)}
      >
        <Pressable
          className="flex-1 items-center justify-center px-6"
          style={{ backgroundColor: modalOverlayBg }}
          onPress={() => setShowRenameTakeModal(false)}
        >
          <Pressable
            className="rounded-2xl w-full max-w-sm border"
            style={{ backgroundColor: modalBg, borderColor: modalBorder }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <View className="p-6 border-b" style={{ borderBottomColor: modalBorder }}>
              <Text className="text-xl font-semibold" style={{ color: textPrimary }}>Rename Take</Text>
              <Text className="text-base mt-2" style={{ color: textSecondary }}>
                Enter a new name for this take
              </Text>
            </View>

            {/* Input Field */}
            <View className="p-6 border-b" style={{ borderBottomColor: modalBorder }}>
              <TextInput
                value={newTakeName}
                onChangeText={setNewTakeName}
                placeholder="Take name"
                placeholderTextColor={inputPlaceholder}
                className="text-base px-4 py-3 rounded-xl"
                style={{ backgroundColor: inputBg, color: inputText }}
                autoFocus
              />
            </View>

            {/* Modal Buttons */}
            <View className="p-4 gap-3">
              {/* Save Button */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleRenameTake();
                }}
                className="bg-blue-600 rounded-xl py-4 items-center"
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text className="text-white text-base font-semibold">Save</Text>
              </Pressable>

              {/* Cancel Button */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowRenameTakeModal(false);
                }}
                className="rounded-xl py-4 items-center"
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                  backgroundColor: inputBg,
                })}
              >
                <Text className="text-base font-semibold" style={{ color: textPrimary }}>Cancel</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
