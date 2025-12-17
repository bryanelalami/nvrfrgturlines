import React, { useState, useMemo, useRef } from "react";
import { View, Text, Pressable, ScrollView, Image, Alert, TextInput, Animated, PanResponder } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Pencil, ChevronLeft, MoreVertical, Video, Search, X, Check, Home } from "lucide-react-native";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { useFolderStore } from "../state/folders";
import * as Haptics from "expo-haptics";
import * as ContextMenu from "zeego/context-menu";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { LiquidGlassTheme } from "../theme/liquidGlass";

export default function FolderViewScreen({ navigation, route }: any) {
  const { folderId } = route.params;
  const insets = useSafeAreaInsets();

  // Library store
  const scripts = Object.values(useLibraryStore((s) => s.scripts));
  const getRecordingsByScript = useLibraryStore((s) => s.getRecordingsByScript);
  const deleteScript = useLibraryStore((s) => s.deleteScript);
  const renameScript = useLibraryStore((s) => s.renameScript);
  const updateScriptThumbnail = useLibraryStore((s) => s.updateScriptThumbnail);

  // Folder store
  const folder = useFolderStore((s) => s.folders[folderId]);
  const getScriptFolder = useFolderStore((s) => s.getScriptFolder);
  const moveScriptToFolder = useFolderStore((s) => s.moveScriptToFolder);

  // Get theme
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Local state
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "date">("date");

  // Selection state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const textTertiary = isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.4)";
  const cardBg = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.03)";
  const cardBgPressed = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;
  const headerBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";
  const buttonBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const iconColor = isDark ? "#FFFFFF" : "#000000";
  const thumbnailBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const thumbnailBorder = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const inputBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)";
  const emptyStateIconColor = isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)";

  // Filter scripts that belong to this folder
  const folderScripts = useMemo(() => {
    let filtered = scripts.filter((script) => {
      const scriptFolder = getScriptFolder(script.id);
      const matchesFolder = scriptFolder?.id === folderId;
      const matchesSearch = script.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFolder && matchesSearch;
    });

    if (sortBy === "name") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      filtered.sort((a, b) => b.createdAt - a.createdAt);
    }

    return filtered;
  }, [scripts, folderId, searchQuery, sortBy, getScriptFolder]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  const handleEditProjectName = (projectId: string, currentTitle: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.prompt(
      'Edit Project Name',
      'Enter a new name for this project',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Save',
          onPress: (newTitle) => {
            if (newTitle && newTitle.trim()) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              renameScript(projectId, newTitle.trim());
            }
          },
        },
      ],
      'plain-text',
      currentTitle
    );
  };

  const handleDeleteProject = (projectId: string, projectTitle: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Delete Project',
      `Are you sure you want to delete "${projectTitle}"? This will also delete all recordings associated with this project.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            deleteScript(projectId);
          },
        },
      ]
    );
  };

  const handleMoveToHomeFolder = (scriptId: string) => {
    moveScriptToFolder(scriptId, '');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  // Selection handlers
  const handleEnterSelectionMode = (projectId: string) => {
    setSelectionMode(true);
    setSelectedProjects(new Set([projectId]));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleToggleSelection = (projectId: string) => {
    setSelectedProjects(prev => {
      const newSet = new Set(prev);
      if (newSet.has(projectId)) {
        newSet.delete(projectId);
      } else {
        newSet.add(projectId);
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return newSet;
    });
  };

  const handleExitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedProjects(new Set());
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedProjects(new Set());
    } else {
      const allIds = new Set(folderScripts.map(s => s.id));
      setSelectedProjects(allIds);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const isAllSelected = useMemo(() => {
    return folderScripts.length > 0 && selectedProjects.size === folderScripts.length;
  }, [folderScripts, selectedProjects]);

  const handleMoveSelectedToHome = () => {
    Alert.alert(
      'Move to Home',
      `Move ${selectedProjects.size} project${selectedProjects.size !== 1 ? 's' : ''} to home folder?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Move',
          onPress: () => {
            selectedProjects.forEach(projectId => {
              moveScriptToFolder(projectId, '');
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            handleExitSelectionMode();
          },
        },
      ]
    );
  };

  const handleShowProperties = (projectId: string) => {
    const script = scripts.find((s) => s.id === projectId);
    if (!script) return;

    const recordings = getRecordingsByScript(projectId);
    const folder = getScriptFolder(projectId);

    Alert.alert(
      'Project Properties',
      `Name: ${script.title}\n` +
      `Created: ${formatDate(script.createdAt)}\n` +
      `Recordings: ${recordings.length}\n` +
      `Folder: ${folder?.name || 'None'}\n` +
      `Reading Speed: ${script.readingSpeed}\n` +
      `Tone: ${script.tone}`
    );
  };

  const renderProjectCard = (item: typeof scripts[0]) => {
    const recordings = getRecordingsByScript(item.id);
    const recordingCount = recordings.length;
    const isSelected = selectedProjects.has(item.id);

    return (
      <ContextMenu.Root key={item.id}>
        <ContextMenu.Trigger>
          <Pressable
            onPress={() => {
              if (selectionMode) {
                handleToggleSelection(item.id);
              } else {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (recordingCount > 0) {
                  navigation.navigate("Takes", { projectId: item.id });
                } else {
                  navigation.navigate("ProjectDetail", { projectId: item.id });
                }
              }
            }}
          >
            {({ pressed }) => (
              <View
                className="rounded-3xl overflow-hidden mb-3"
                style={{
                  backgroundColor: pressed ? cardBgPressed : cardBg,
                  borderWidth: 1,
                  borderColor: cardBorder,
                  ...LiquidGlassTheme.shadows.sm,
                }}
              >
                <BlurView intensity={30} tint={blurTint} className="flex-row items-center p-3">
                  {/* Thumbnail with selection overlay */}
                  <View className="mr-3">
                    <View
                      className="w-16 h-16 rounded-2xl overflow-hidden items-center justify-center"
                      style={{
                        backgroundColor: thumbnailBg,
                        borderWidth: 1,
                        borderColor: thumbnailBorder,
                      }}
                    >
                      {item.thumbnailUri ? (
                        <Image
                          source={{ uri: item.thumbnailUri }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <Pencil size={20} color={textTertiary} strokeWidth={2} />
                      )}
                    </View>

                    {/* Selection Checkbox Overlay */}
                    {selectionMode && (
                      <View
                        className="absolute top-1 right-1 w-5 h-5 rounded-full items-center justify-center"
                        style={{
                          backgroundColor: isSelected ? '#007AFF' : 'rgba(0, 0, 0, 0.6)',
                          borderWidth: isSelected ? 0 : 1.5,
                          borderColor: '#FFFFFF',
                        }}
                      >
                        {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                      </View>
                    )}
                  </View>

                  {/* Project Info */}
                  <View className="flex-1">
                    <Text
                      className="font-semibold mb-1"
                      numberOfLines={1}
                      style={{ fontSize: LiquidGlassTheme.typography.sizes.md, color: textPrimary }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: textTertiary }}
                    >
                      {formatDate(item.createdAt)}
                    </Text>
                  </View>

                  {/* Recording Count Badge */}
                  {recordingCount > 0 && (
                    <View
                      className="flex-row items-center gap-1.5 px-3 py-2 rounded-full"
                      style={{
                        backgroundColor: "rgba(0, 122, 255, 0.15)",
                        borderWidth: 1,
                        borderColor: "rgba(0, 122, 255, 0.3)",
                      }}
                    >
                      <Video size={16} color={LiquidGlassTheme.colors.accent.blue} strokeWidth={2} />
                      <Text
                        className="font-semibold"
                        style={{
                          color: LiquidGlassTheme.colors.accent.blue,
                          fontSize: LiquidGlassTheme.typography.sizes.sm,
                        }}
                      >
                        {recordingCount}
                      </Text>
                    </View>
                  )}
                </BlurView>
              </View>
            )}
          </Pressable>
        </ContextMenu.Trigger>

        {!selectionMode && (
          <ContextMenu.Content>
            <ContextMenu.Item
              key="select"
              onSelect={() => {
                handleEnterSelectionMode(item.id);
              }}
            >
              <ContextMenu.ItemTitle>Select Multiple</ContextMenu.ItemTitle>
              <ContextMenu.ItemIcon ios={{ name: 'square.grid.2x2' }} />
            </ContextMenu.Item>

            <ContextMenu.Separator />

            <ContextMenu.Item
              key="rename"
              onSelect={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleEditProjectName(item.id, item.title);
              }}
            >
              <ContextMenu.ItemTitle>Rename</ContextMenu.ItemTitle>
              <ContextMenu.ItemIcon ios={{ name: 'pencil' }} />
            </ContextMenu.Item>

            <ContextMenu.Item
              key="move-home"
              onSelect={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleMoveToHomeFolder(item.id);
              }}
            >
              <ContextMenu.ItemTitle>Move to Home</ContextMenu.ItemTitle>
              <ContextMenu.ItemIcon ios={{ name: 'house' }} />
            </ContextMenu.Item>

            <ContextMenu.Item
              key="properties"
              onSelect={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleShowProperties(item.id);
              }}
            >
              <ContextMenu.ItemTitle>Properties</ContextMenu.ItemTitle>
              <ContextMenu.ItemIcon ios={{ name: 'info.circle' }} />
            </ContextMenu.Item>

            <ContextMenu.Separator />

            <ContextMenu.Item
              key="delete"
              destructive
              onSelect={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                handleDeleteProject(item.id, item.title);
              }}
            >
              <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
              <ContextMenu.ItemIcon ios={{ name: 'trash' }} />
            </ContextMenu.Item>
          </ContextMenu.Content>
        )}
      </ContextMenu.Root>
    );
  };

  if (!folder) {
    return (
      <View className="flex-1" style={{ backgroundColor: bgColor }}>
        <View className="flex-1 items-center justify-center">
          <Text style={{ color: textPrimary }}>Folder not found</Text>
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
          <View className="flex-row items-center justify-between">
            {/* Back button */}
            <Pressable
              onPress={() => {
                if (selectionMode) {
                  handleExitSelectionMode();
                } else {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  navigation.goBack();
                }
              }}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: buttonBg }}
            >
              <ChevronLeft size={24} color={iconColor} strokeWidth={2} />
            </Pressable>

            {/* Centered folder name or selection count */}
            <View className="absolute left-0 right-0 items-center" style={{ pointerEvents: 'none' }}>
              <Text
                className="font-semibold"
                numberOfLines={1}
                style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
              >
                {selectionMode ? `${selectedProjects.size} Selected` : folder.name}
              </Text>
            </View>

            {/* Select All / Done button */}
            {selectionMode ? (
              <Pressable
                onPress={handleSelectAll}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.7 : 1,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                })}
              >
                <Text
                  style={{
                    color: "#007AFF",
                    fontSize: 17,
                    fontWeight: "600",
                  }}
                >
                  {isAllSelected ? "Deselect All" : "Select All"}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Add folder options menu
                }}
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: buttonBg }}
              >
                <MoreVertical size={20} color={iconColor} strokeWidth={2} />
              </Pressable>
            )}
          </View>
        </View>
      </BlurView>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View className="px-6 pt-4 pb-2">
          <View
            className="flex-row items-center rounded-2xl px-4 py-3"
            style={{
              backgroundColor: inputBg,
              borderWidth: 1,
              borderColor: cardBorder,
            }}
          >
            <Search size={20} color={textSecondary} strokeWidth={2} />
            <TextInput
              className="flex-1 ml-3"
              placeholder="Search"
              placeholderTextColor={textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.md,
                color: textPrimary,
              }}
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSearchQuery("");
                }}
                className="ml-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View
                  className="w-5 h-5 rounded-full items-center justify-center"
                  style={{ backgroundColor: textSecondary }}
                >
                  <X size={14} color={bgColor} strokeWidth={2.5} />
                </View>
              </Pressable>
            )}
          </View>
        </View>

        {/* Projects Section */}
        <View className="px-6 pt-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text
              className="font-bold"
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.lg,
                color: textPrimary,
              }}
            >
              Projects
            </Text>
            <Text
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.sm,
                color: textSecondary,
              }}
            >
              {folderScripts.length} {folderScripts.length === 1 ? 'project' : 'projects'}
            </Text>
          </View>

          {folderScripts.length === 0 ? (
            <View className="items-center mt-16 px-6">
              <View
                className="w-20 h-20 rounded-3xl items-center justify-center mb-4"
                style={{
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: cardBorder,
                }}
              >
                <Pencil size={32} color={emptyStateIconColor} strokeWidth={2} />
              </View>
              <Text
                className="text-center mb-2"
                style={{
                  color: textPrimary,
                  fontSize: LiquidGlassTheme.typography.sizes.md,
                  fontWeight: "600",
                }}
              >
                No projects in this folder
              </Text>
              <Text
                className="text-center"
                style={{
                  color: textTertiary,
                  fontSize: LiquidGlassTheme.typography.sizes.sm,
                }}
              >
                {searchQuery ? 'Try a different search term' : 'Move projects here to organize your work'}
              </Text>
            </View>
          ) : (
            <View>
              {folderScripts.map(renderProjectCard)}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar - Shows when in selection mode */}
      {selectionMode && selectedProjects.size > 0 && (
        <View
          className="absolute left-0 right-0 items-center"
          style={{
            bottom: insets.bottom + 20,
          }}
        >
          {/* Action button */}
          <Pressable
            onPress={handleMoveSelectedToHome}
            style={({ pressed }) => ({
              opacity: pressed ? 0.8 : 1,
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 24,
              backgroundColor: "#007AFF",
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              ...LiquidGlassTheme.shadows.lg,
            })}
          >
            <Home size={20} color="#FFFFFF" strokeWidth={2.5} />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: "600",
              }}
            >
              Move to Home ({selectedProjects.size})
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
