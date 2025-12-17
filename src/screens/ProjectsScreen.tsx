import React, { useState, useMemo, useRef, useEffect } from "react";
import { View, Text, Pressable, ScrollView, Image, Alert, TextInput, Animated, PanResponder } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Pencil, MoreVertical, Grid2x2, Video, Search, Plus, X, GripVertical, Check, Trash2, FolderInput, Bell, Loader, Share2, Folder } from "lucide-react-native";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";
import { useFolderStore } from "../state/folders";
import { useVideoGenerationStore } from "../state/videoGeneration";
import { useNotificationsStore } from "../state/notifications";
import * as Haptics from "expo-haptics";
import * as ContextMenu from "zeego/context-menu";
import * as DropdownMenu from "zeego/dropdown-menu";
import { LiquidGlassTheme } from "../theme/liquidGlass";

interface ProjectsScreenProps {
  navigation: any;
  searchQuery?: string;
}

export default function ProjectsScreen({ navigation, searchQuery = "" }: ProjectsScreenProps) {
  const insets = useSafeAreaInsets();

  // Library store
  const scripts = Object.values(useLibraryStore((s) => s.scripts));
  const getRecordingsByScript = useLibraryStore((s) => s.getRecordingsByScript);
  const deleteScript = useLibraryStore((s) => s.deleteScript);
  const renameScript = useLibraryStore((s) => s.renameScript);

  // Video generation store
  const jobs = useVideoGenerationStore((s) => s.jobs);
  const activeJobs = useMemo(() => {
    return Object.values(jobs).filter(job => job.status === 'generating');
  }, [jobs]);

  // Notifications store
  const unreadCount = useNotificationsStore((s) => s.getUnreadCount());

  // Folder store
  const folders = Object.values(useFolderStore((s) => s.folders)).sort((a, b) => a.createdAt - b.createdAt);
  const createFolder = useFolderStore((s) => s.createFolder);
  const renameFolder = useFolderStore((s) => s.renameFolder);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);
  const moveScriptToFolder = useFolderStore((s) => s.moveScriptToFolder);
  const getScriptFolder = useFolderStore((s) => s.getScriptFolder);

  // Get theme
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Local state
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [sortBy, setSortBy] = useState<"name" | "date">("date");

  // Selection state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [selectedFolders, setSelectedFolders] = useState<Set<string>>(new Set());

  // Drag and drop state
  const [draggingProject, setDraggingProject] = useState<string | null>(null);
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null);
  const dragPosition = useRef(new Animated.ValueXY()).current;
  const dragScale = useRef(new Animated.Value(1)).current;
  const folderScales = useRef<Record<string, Animated.Value>>({}).current;
  const folderLayouts = useRef<Record<string, { x: number; y: number; width: number; height: number }>>({}).current;
  const folderRefs = useRef<Record<string, any>>({}).current;
  const panResponders = useRef<Record<string, ReturnType<typeof PanResponder.create>>>({}).current;
  const scrollViewRef = useRef<ScrollView>(null);
  const [scrollY, setScrollY] = useState(0);
  const dragStartPositions = useRef<{ projectInitialY: number; touchStartY: number }>({ projectInitialY: 0, touchStartY: 0 });
  const projectRefs = useRef<Record<string, any>>({}).current;

  // Clean up folder tracking objects when folders are deleted
  useEffect(() => {
    const currentFolderIds = new Set(folders.map(f => f.id));

    // Remove refs, scales, and layouts for deleted folders
    Object.keys(folderRefs).forEach(id => {
      if (!currentFolderIds.has(id)) {
        delete folderRefs[id];
        delete folderScales[id];
        delete folderLayouts[id];
      }
    });
  }, [folders]);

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
  const emptyStateIconColor = isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)";
  const thumbnailBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const thumbnailBorder = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
  const inputBg = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)";

  // Filter and sort scripts
  const filteredAndSortedScripts = useMemo(() => {
    let filtered = scripts.filter((script) => {
      const matchesSearch = script.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    if (sortBy === "name") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      filtered.sort((a, b) => b.createdAt - a.createdAt);
    }

    return filtered;
  }, [scripts, searchQuery, sortBy]);

  // Organize scripts by folder
  const organizedScripts = useMemo(() => {
    const withoutFolder: typeof filteredAndSortedScripts = [];
    const byFolder: Record<string, typeof filteredAndSortedScripts> = {};

    filteredAndSortedScripts.forEach((script) => {
      const folder = getScriptFolder(script.id);
      if (folder) {
        if (!byFolder[folder.id]) {
          byFolder[folder.id] = [];
        }
        byFolder[folder.id].push(script);
      } else {
        withoutFolder.push(script);
      }
    });

    return { withoutFolder, byFolder };
  }, [filteredAndSortedScripts, getScriptFolder]);

  // Filter folders based on search
  const filteredFolders = useMemo(() => {
    return folders.filter((folder) => {
      const matchesSearch = folder.name.toLowerCase().includes(searchQuery.toLowerCase());
      const hasMatchingScripts = organizedScripts.byFolder[folder.id]?.length > 0;
      return matchesSearch || hasMatchingScripts;
    });
  }, [folders, searchQuery, organizedScripts]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  const handleCreateFolder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.prompt(
      'Create Folder',
      'Enter a name for the new folder',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Create',
          onPress: (folderName) => {
            if (folderName && folderName.trim()) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              createFolder(folderName.trim());
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleRenameFolder = (folderId: string, currentName: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.prompt(
      'Rename Folder',
      'Enter a new name for this folder',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
        },
        {
          text: 'Save',
          onPress: (newName) => {
            if (newName && newName.trim()) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              renameFolder(folderId, newName.trim());
            }
          },
        },
      ],
      'plain-text',
      currentName
    );
  };

  const handleDeleteFolder = (folderId: string, folderName: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Delete Folder',
      `Are you sure you want to delete "${folderName}"? Scripts inside will not be deleted.`,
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
            deleteFolder(folderId);
          },
        },
      ]
    );
  };

  const handleMoveToFolder = (scriptId: string, folderId: string) => {
    moveScriptToFolder(scriptId, folderId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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

  // Selection handlers
  const handleEnterSelectionMode = (itemId: string, type: 'project' | 'folder') => {
    setSelectionMode(true);
    if (type === 'project') {
      setSelectedProjects(new Set([itemId]));
    } else {
      setSelectedFolders(new Set([itemId]));
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleToggleSelection = (itemId: string, type: 'project' | 'folder') => {
    if (type === 'project') {
      setSelectedProjects(prev => {
        const newSet = new Set(prev);
        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return newSet;
      });
    } else {
      setSelectedFolders(prev => {
        const newSet = new Set(prev);
        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return newSet;
      });
    }
  };

  const handleExitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedProjects(new Set());
    setSelectedFolders(new Set());
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      // Deselect all
      setSelectedProjects(new Set());
      setSelectedFolders(new Set());
    } else {
      // Select all visible projects and folders
      const allProjectIds = new Set(organizedScripts.withoutFolder.map(s => s.id));
      const allFolderIds = new Set(filteredFolders.map(f => f.id));
      setSelectedProjects(allProjectIds);
      setSelectedFolders(allFolderIds);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const isAllSelected = useMemo(() => {
    const totalVisible = organizedScripts.withoutFolder.length + filteredFolders.length;
    const totalSelected = selectedProjects.size + selectedFolders.size;
    return totalVisible > 0 && totalSelected === totalVisible;
  }, [organizedScripts.withoutFolder, filteredFolders, selectedProjects, selectedFolders]);

  const handleDeleteSelected = () => {
    const projectCount = selectedProjects.size;
    const folderCount = selectedFolders.size;
    const totalCount = projectCount + folderCount;

    Alert.alert(
      'Delete Items',
      `Are you sure you want to delete ${totalCount} item${totalCount !== 1 ? 's' : ''}?${folderCount > 0 ? ' Scripts inside folders will not be deleted.' : ''}`,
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
            // Delete selected projects
            selectedProjects.forEach(projectId => {
              deleteScript(projectId);
            });

            // Delete selected folders
            selectedFolders.forEach(folderId => {
              deleteFolder(folderId);
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            handleExitSelectionMode();
          },
        },
      ]
    );
  };

  const handleMoveSelectedToFolder = (targetFolderId: string) => {
    selectedProjects.forEach(projectId => {
      moveScriptToFolder(projectId, targetFolderId);
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    handleExitSelectionMode();
  };

  // Initialize folder scale animations
  const getFolderScale = (folderId: string) => {
    if (!folderScales[folderId]) {
      folderScales[folderId] = new Animated.Value(1);
    }
    return folderScales[folderId];
  };

  // Check if a point is inside a folder using real-time measurement
  const isPointInFolder = (touchX: number, touchY: number, folderId: string) => {
    const layout = folderLayouts[folderId];
    if (!layout) {
      return false;
    }

    const hitbox = {
      left: layout.x - 10,  // Add 10px buffer for easier dropping
      right: layout.x + layout.width + 10,
      top: layout.y - 10,
      bottom: layout.y + layout.height + 10,
    };

    const isInside = (
      touchX >= hitbox.left &&
      touchX <= hitbox.right &&
      touchY >= hitbox.top &&
      touchY <= hitbox.bottom
    );

    return isInside;
  };

  // Update folder positions - called continuously during drag
  const updateFolderPositions = () => {
    return Promise.all(
      Object.keys(folderRefs).map(folderId => {
        return new Promise<void>((resolve) => {
          const ref = folderRefs[folderId];
          if (ref) {
            ref.measureInWindow((x: number, y: number, width: number, height: number) => {
              if (x !== undefined && y !== undefined && width !== undefined && height !== undefined) {
                folderLayouts[folderId] = { x, y, width, height };
              }
              resolve();
            });
          } else {
            resolve();
          }
        });
      })
    );
  };

  // Create pan responder for drag handle
  const createDragHandlePanResponder = (projectId: string) => {
    let currentHoveredFolder: string | null = null; // Local state to track hovered folder during drag

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,

      onPanResponderGrant: async (evt) => {
        // Start dragging immediately when touching drag handle
        setDraggingProject(projectId);
        currentHoveredFolder = null;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        // Update all folder positions before starting drag
        await updateFolderPositions();

        // Animate scale up
        Animated.spring(dragScale, {
          toValue: 1.1,
          useNativeDriver: false,
          tension: 200,
          friction: 10,
        }).start();
      },

      onPanResponderMove: (evt, gestureState) => {
        dragPosition.setValue({ x: gestureState.dx, y: gestureState.dy });

        // Get touch position - pageX/pageY are relative to the window
        const touchX = evt.nativeEvent.pageX;
        const touchY = evt.nativeEvent.pageY;

        // Update folder positions on every move to handle scrolling
        updateFolderPositions().then(() => {
          // Check which folder we're hovering over
          let foundHoveredFolder: string | null = null;

          for (const folderId of Object.keys(folderLayouts)) {
            if (isPointInFolder(touchX, touchY, folderId)) {
              foundHoveredFolder = folderId;
              break;
            }
          }

          // Update hovered folder and trigger haptics only when it changes
          if (foundHoveredFolder !== currentHoveredFolder) {
            if (foundHoveredFolder) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Animated.spring(getFolderScale(foundHoveredFolder), {
                toValue: 1.08,
                useNativeDriver: false,
                tension: 200,
                friction: 10,
              }).start();
            }

            if (currentHoveredFolder) {
              Animated.spring(getFolderScale(currentHoveredFolder), {
                toValue: 1,
                useNativeDriver: false,
                tension: 200,
                friction: 10,
              }).start();
            }

            currentHoveredFolder = foundHoveredFolder;
            setHoveredFolder(foundHoveredFolder);
          }
        });
      },

      onPanResponderRelease: () => {
        // Drop the project - use the local state to ensure we have the right folder
        console.log(`Dropping project ${projectId.slice(0, 8)} on folder: ${currentHoveredFolder?.slice(0, 8) || 'none'}`);

        if (currentHoveredFolder) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          handleMoveToFolder(projectId, currentHoveredFolder);

          Animated.spring(getFolderScale(currentHoveredFolder), {
            toValue: 1,
            useNativeDriver: false,
            tension: 200,
            friction: 10,
          }).start();
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        // Reset drag state
        Animated.parallel([
          Animated.spring(dragPosition, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            tension: 200,
            friction: 10,
          }),
          Animated.spring(dragScale, {
            toValue: 1,
            useNativeDriver: false,
            tension: 200,
            friction: 10,
          }),
        ]).start(() => {
          // Defer state updates to avoid updating during render/commit phase
          requestAnimationFrame(() => {
            setDraggingProject(null);
            setHoveredFolder(null);
            currentHoveredFolder = null;
          });
        });
      },
    });
  };

  const renderProjectCard = (item: typeof scripts[0]) => {
    const recordings = getRecordingsByScript(item.id);
    const recordingCount = recordings.length;
    const isDragging = draggingProject === item.id;
    const isSelected = selectedProjects.has(item.id);

    // Check if there's an active job for this script
    const activeJob = activeJobs.find(job => job.scriptId === item.id);

    // Create drag handle pan responder if it doesn't exist
    if (!panResponders[item.id]) {
      panResponders[item.id] = createDragHandlePanResponder(item.id);
    }

    // Card content component - shared between selection mode and normal mode
    const renderCardContent = (pressed: boolean) => {
      if (viewMode === 'grid') {
        return (
          <View>
            {/* Card with script preview */}
            <View
              className="rounded-3xl overflow-hidden mb-2"
              style={{
                backgroundColor: pressed ? cardBgPressed : cardBg,
                borderWidth: isSelected ? 3 : 1,
                borderColor: isSelected ? LiquidGlassTheme.colors.accent.blue : cardBorder,
                aspectRatio: 1,
                padding: 16,
              }}
            >
              {/* Drag Handle - Top Left */}
              {!selectionMode && (
                <View
                  {...panResponders[item.id].panHandlers}
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    zIndex: 20,
                    padding: 4,
                    backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
                    borderRadius: 8,
                  }}
                >
                  <GripVertical size={18} color={textSecondary} strokeWidth={2} />
                </View>
              )}

              {/* Selection checkmark */}
              {selectionMode && (
                <View
                  className="absolute top-1 right-1 z-10 w-5 h-5 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: isSelected ? '#007AFF' : 'rgba(0, 0, 0, 0.6)',
                    borderWidth: isSelected ? 0 : 1.5,
                    borderColor: '#FFFFFF',
                  }}
                >
                  {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              )}

              {/* Loading indicator for active video generation */}
              {!selectionMode && activeJob && (
                <View
                  className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: isDark ? "rgba(0, 122, 255, 0.2)" : "rgba(0, 122, 255, 0.15)",
                    borderWidth: 2,
                    borderColor: "#007AFF",
                  }}
                >
                  <Loader size={16} color="#007AFF" strokeWidth={2.5} />
                </View>
              )}

              <Text
                className="leading-relaxed"
                numberOfLines={6}
                style={{
                  fontSize: LiquidGlassTheme.typography.sizes.sm,
                  color: textSecondary,
                  lineHeight: 20,
                }}
              >
                {item.script?.script?.map(line => line.text).join(' ') || 'No script content'}
              </Text>
            </View>

            {/* Title below card */}
            <Text
              className="font-semibold"
              numberOfLines={1}
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.md,
                color: textPrimary,
              }}
            >
              {item.title}
            </Text>
          </View>
        );
      } else {
        // List view
        return (
          <View
            className="rounded-3xl overflow-hidden mb-3"
            style={{
              backgroundColor: pressed ? cardBgPressed : cardBg,
              borderWidth: isSelected ? 3 : 1,
              borderColor: isSelected ? LiquidGlassTheme.colors.accent.blue : cardBorder,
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

              {/* Drag Handle - only show when not in selection mode */}
              {!selectionMode && (
                <View
                  {...panResponders[item.id].panHandlers}
                  style={{ padding: 8, marginRight: 4, marginLeft: -8 }}
                >
                  <GripVertical size={20} color={textSecondary} strokeWidth={2} />
                </View>
              )}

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
              {recordingCount > 0 && !activeJob && (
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

              {/* Loading indicator for active video generation */}
              {activeJob && (
                <View
                  className="flex-row items-center gap-2 px-3 py-2 rounded-full"
                  style={{
                    backgroundColor: isDark ? "rgba(0, 122, 255, 0.2)" : "rgba(0, 122, 255, 0.15)",
                    borderWidth: 1,
                    borderColor: "#007AFF",
                  }}
                >
                  <Loader size={16} color="#007AFF" strokeWidth={2.5} />
                  <Text
                    className="font-semibold"
                    style={{
                      color: "#007AFF",
                      fontSize: LiquidGlassTheme.typography.sizes.sm,
                    }}
                  >
                    {Math.round(activeJob.progress)}%
                  </Text>
                </View>
              )}
            </BlurView>
          </View>
        );
      }
    };

    // Handle press action
    const handlePress = () => {
      if (selectionMode) {
        handleToggleSelection(item.id, 'project');
      } else if (!draggingProject) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (recordingCount > 0) {
          navigation.navigate("Takes", { projectId: item.id });
        } else {
          navigation.navigate("ProjectDetail", { projectId: item.id });
        }
      }
    };

    // When in selection mode, render without ContextMenu
    if (selectionMode) {
      return (
        <Animated.View
          key={item.id}
          style={{
            width: viewMode === 'grid' ? '47%' : '100%',
            marginBottom: viewMode === 'grid' ? 12 : 0,
          }}
        >
          <Pressable onPress={handlePress}>
            {({ pressed }) => renderCardContent(pressed)}
          </Pressable>
        </Animated.View>
      );
    }

    // Normal mode with ContextMenu
    return (
      <Animated.View
        key={item.id}
        style={{
          width: viewMode === 'grid' ? '47%' : '100%',
          transform: [
            { translateX: isDragging ? dragPosition.x : 0 },
            { translateY: isDragging ? dragPosition.y : 0 },
            { scale: isDragging ? dragScale : 1 },
          ],
          opacity: isDragging ? 0.8 : 1,
          zIndex: isDragging ? 1000 : 1,
          marginBottom: viewMode === 'grid' ? 12 : 0,
        }}
      >
        <ContextMenu.Root>
          <ContextMenu.Trigger>
            <Pressable
              onPress={handlePress}
              disabled={!!draggingProject && draggingProject !== item.id}
            >
              {({ pressed }) => renderCardContent(pressed)}
            </Pressable>
          </ContextMenu.Trigger>

          <ContextMenu.Content>
            <ContextMenu.Item
              key="select"
              onSelect={() => {
                handleEnterSelectionMode(item.id, 'project');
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

            <ContextMenu.Sub key="move">
              <ContextMenu.SubTrigger key="move-trigger">
                <ContextMenu.ItemTitle>Move</ContextMenu.ItemTitle>
                <ContextMenu.ItemIcon ios={{ name: 'folder' }} />
              </ContextMenu.SubTrigger>
              <ContextMenu.SubContent>
                <ContextMenu.Item
                  key="home-folder"
                  onSelect={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handleMoveToFolder(item.id, '');
                  }}
                >
                  <ContextMenu.ItemTitle>Home folder</ContextMenu.ItemTitle>
                  <ContextMenu.ItemIcon ios={{ name: 'house' }} />
                </ContextMenu.Item>
                {folders.map((folder) => (
                  <ContextMenu.Item
                    key={folder.id}
                    onSelect={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      handleMoveToFolder(item.id, folder.id);
                    }}
                  >
                    <ContextMenu.ItemTitle>{folder.name}</ContextMenu.ItemTitle>
                    <ContextMenu.ItemIcon ios={{ name: 'folder' }} />
                  </ContextMenu.Item>
                ))}
              </ContextMenu.SubContent>
            </ContextMenu.Sub>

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
        </ContextMenu.Root>
      </Animated.View>
    );
  };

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
          {selectionMode ? (
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={handleSelectAll}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text
                  style={{
                    color: "#007AFF",
                    fontSize: 15,
                    fontWeight: "600",
                  }}
                >
                  Select All
                </Text>
              </Pressable>

              <Text
                className="font-semibold"
                style={{ fontSize: 17, color: textPrimary }}
              >
                {selectedProjects.size + selectedFolders.size} Selected
              </Text>

              <Pressable
                onPress={handleExitSelectionMode}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text
                  style={{
                    color: "#007AFF",
                    fontSize: 15,
                    fontWeight: "600",
                  }}
                >
                  Done
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="flex-row items-center justify-between">
              <Image
                source={require("../../assets/icon-1763075455155.png")}
                style={{ width: 48, height: 48 }}
                resizeMode="contain"
              />

              <Text
                className="font-semibold flex-1 text-center"
                style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary }}
              >
                Projects
              </Text>

              <View className="flex-row items-center" style={{ gap: 8 }}>
                {/* Notification Bell */}
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    if (selectionMode) {
                      handleExitSelectionMode();
                    }
                    navigation.navigate("Notifications");
                  }}
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: buttonBg }}
                >
                  <View>
                    <Bell size={20} color={iconColor} strokeWidth={2} />
                    {unreadCount > 0 && (
                      <View
                        style={{
                          position: 'absolute',
                          top: -4,
                          right: -4,
                          backgroundColor: '#FF3B30',
                          borderRadius: 10,
                          minWidth: 18,
                          height: 18,
                          alignItems: 'center',
                          justifyContent: 'center',
                          paddingHorizontal: 4,
                        }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>
                          {unreadCount}
                        </Text>
                      </View>
                    )}
                  </View>
                </Pressable>

                {/* Options button */}
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <Pressable
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                      className="w-10 h-10 rounded-full items-center justify-center"
                      style={{ backgroundColor: buttonBg }}
                    >
                      <MoreVertical size={20} color={iconColor} strokeWidth={2} />
                    </Pressable>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Content>
                    <DropdownMenu.Item
                      key="select"
                      onSelect={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSelectionMode(true);
                      }}
                    >
                      <DropdownMenu.ItemTitle>Select Multiple</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'square.grid.2x2' }} />
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator />

                    <DropdownMenu.Label>View Mode</DropdownMenu.Label>

                    <DropdownMenu.CheckboxItem
                      key="grid"
                      value={viewMode === "grid"}
                      onValueChange={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setViewMode("grid");
                      }}
                    >
                      <DropdownMenu.ItemTitle>Grid</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'square.grid.2x2' }} />
                    </DropdownMenu.CheckboxItem>

                    <DropdownMenu.CheckboxItem
                      key="list"
                      value={viewMode === "list"}
                      onValueChange={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setViewMode("list");
                      }}
                    >
                      <DropdownMenu.ItemTitle>List</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'list.bullet' }} />
                    </DropdownMenu.CheckboxItem>

                    <DropdownMenu.Separator />

                    <DropdownMenu.Label>Sort By</DropdownMenu.Label>

                    <DropdownMenu.CheckboxItem
                      key="name"
                      value={sortBy === "name"}
                      onValueChange={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSortBy("name");
                      }}
                    >
                      <DropdownMenu.ItemTitle>Name</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'textformat' }} />
                    </DropdownMenu.CheckboxItem>

                    <DropdownMenu.CheckboxItem
                      key="date"
                      value={sortBy === "date"}
                      onValueChange={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSortBy("date");
                      }}
                    >
                      <DropdownMenu.ItemTitle>Date</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'calendar' }} />
                    </DropdownMenu.CheckboxItem>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </View>
            </View>
          )}
        </View>
      </BlurView>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!draggingProject}
      >
        {/* Folders Section */}
        <View className="px-6 pt-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text
              className="font-bold"
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.lg,
                color: textPrimary,
              }}
            >
              Folders
            </Text>
            <Pressable
              onPress={handleCreateFolder}
              className="w-8 h-8 rounded-full items-center justify-center"
              style={{ backgroundColor: "#FF9800" }}
            >
              <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
            </Pressable>
          </View>

          {filteredFolders.length === 0 && folders.length === 0 ? (
            <Text
              className="text-center py-4"
              style={{
                color: textTertiary,
                fontSize: LiquidGlassTheme.typography.sizes.sm,
              }}
            >
              No folders yet. Tap + to create one.
            </Text>
          ) : (
            <View className={viewMode === 'grid' ? 'flex-row flex-wrap gap-3' : ''}>
              {filteredFolders.map((folder) => {
                const folderScripts = organizedScripts.byFolder[folder.id] || [];
                const isHovered = hoveredFolder === folder.id;
                const isFolderSelected = selectedFolders.has(folder.id);

                // Initialize folder scale if needed
                if (!folderScales[folder.id]) {
                  folderScales[folder.id] = new Animated.Value(1);
                }

                // Folder card content - shared between selection mode and normal mode
                const renderFolderContent = (pressed: boolean) => (
                  <View className="mb-3">
                    {viewMode === 'grid' ? (
                      <>
                        {/* Grid View - Folder Preview Box */}
                        <View
                          className="rounded-3xl overflow-hidden mb-2"
                          style={{
                            backgroundColor: isHovered ? (isDark ? "rgba(0, 122, 255, 0.2)" : "rgba(0, 122, 255, 0.1)") : (pressed ? cardBgPressed : cardBg),
                            borderWidth: isFolderSelected ? 3 : (isHovered ? 2 : 1),
                            borderColor: isFolderSelected ? LiquidGlassTheme.colors.accent.blue : (isHovered ? LiquidGlassTheme.colors.accent.blue : cardBorder),
                            aspectRatio: 1,
                            padding: 12,
                          }}
                        >
                          {/* Selection checkmark */}
                          {selectionMode && (
                            <View
                              className="absolute top-1 right-1 z-10 w-5 h-5 rounded-full items-center justify-center"
                              style={{
                                backgroundColor: isFolderSelected ? '#007AFF' : 'rgba(0, 0, 0, 0.6)',
                                borderWidth: isFolderSelected ? 0 : 1.5,
                                borderColor: '#FFFFFF',
                              }}
                            >
                              {isFolderSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                            </View>
                          )}

                          {/* Script Thumbnails Grid */}
                          <View className="flex-1 flex-row flex-wrap" style={{ gap: 8 }}>
                            {folderScripts.slice(0, 4).map((script) => (
                              <View
                                key={script.id}
                                className="rounded-xl overflow-hidden"
                                style={{
                                  width: '47%',
                                  aspectRatio: 1,
                                  backgroundColor: thumbnailBg,
                                  borderWidth: 1,
                                  borderColor: thumbnailBorder,
                                }}
                              >
                                {script.thumbnailUri ? (
                                  <Image
                                    source={{ uri: script.thumbnailUri }}
                                    className="w-full h-full"
                                    resizeMode="cover"
                                  />
                                ) : (
                                  <View className="w-full h-full items-center justify-center">
                                    <Pencil size={14} color={textTertiary} strokeWidth={2} />
                                  </View>
                                )}
                                {/* Script Title Overlay */}
                                <View
                                  className="absolute bottom-0 left-0 right-0 p-1.5"
                                  style={{
                                    backgroundColor: "rgba(0, 0, 0, 0.75)",
                                  }}
                                >
                                  <Text
                                    numberOfLines={2}
                                    ellipsizeMode="tail"
                                    style={{
                                      fontSize: 9,
                                      color: "#FFFFFF",
                                      lineHeight: 11,
                                      fontWeight: "500",
                                    }}
                                  >
                                    {script.title}
                                  </Text>
                                </View>
                              </View>
                            ))}
                          </View>
                        </View>

                        {/* Folder Name and Count */}
                        <View>
                          <Text
                            className="font-semibold mb-0.5"
                            numberOfLines={1}
                            style={{
                              fontSize: LiquidGlassTheme.typography.sizes.md,
                              color: textPrimary,
                            }}
                          >
                            {folder.name}
                          </Text>
                          <Text
                            style={{
                              fontSize: LiquidGlassTheme.typography.sizes.sm,
                              color: textSecondary,
                            }}
                          >
                            {folderScripts.length} script{folderScripts.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <>
                        {/* List View - Horizontal Layout */}
                        <View
                          className="rounded-3xl overflow-hidden"
                          style={{
                            backgroundColor: isHovered ? (isDark ? "rgba(0, 122, 255, 0.2)" : "rgba(0, 122, 255, 0.1)") : (pressed ? cardBgPressed : cardBg),
                            borderWidth: isFolderSelected ? 3 : (isHovered ? 2 : 1),
                            borderColor: isFolderSelected ? LiquidGlassTheme.colors.accent.blue : (isHovered ? LiquidGlassTheme.colors.accent.blue : cardBorder),
                            ...LiquidGlassTheme.shadows.sm,
                          }}
                        >
                          <BlurView intensity={30} tint={blurTint} className="flex-row items-center p-3">
                            {/* Selection Checkbox */}
                            {selectionMode && (
                              <View
                                className="w-5 h-5 rounded-full items-center justify-center mr-3"
                                style={{
                                  backgroundColor: isFolderSelected ? '#007AFF' : 'rgba(0, 0, 0, 0.6)',
                                  borderWidth: isFolderSelected ? 0 : 1.5,
                                  borderColor: '#FFFFFF',
                                }}
                              >
                                {isFolderSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                              </View>
                            )}

                            {/* Folder Icon */}
                            <View
                              className="w-16 h-16 rounded-2xl overflow-hidden items-center justify-center mr-3"
                              style={{
                                backgroundColor: thumbnailBg,
                                borderWidth: 1,
                                borderColor: thumbnailBorder,
                              }}
                            >
                              <Folder size={28} color={LiquidGlassTheme.colors.accent.blue} strokeWidth={2} />
                            </View>

                            {/* Folder Info */}
                            <View className="flex-1">
                              <Text
                                className="font-semibold mb-1"
                                numberOfLines={1}
                                style={{ fontSize: LiquidGlassTheme.typography.sizes.md, color: textPrimary }}
                              >
                                {folder.name}
                              </Text>
                              <Text
                                style={{
                                  fontSize: LiquidGlassTheme.typography.sizes.sm,
                                  color: textSecondary,
                                }}
                              >
                                {folderScripts.length} script{folderScripts.length !== 1 ? 's' : ''}
                              </Text>
                            </View>

                            {/* Chevron or Script Count Badge */}
                            {folderScripts.length > 0 && (
                              <View
                                className="px-3 py-2 rounded-full"
                                style={{
                                  backgroundColor: "rgba(0, 122, 255, 0.15)",
                                  borderWidth: 1,
                                  borderColor: "rgba(0, 122, 255, 0.3)",
                                }}
                              >
                                <Text
                                  className="font-semibold"
                                  style={{
                                    color: LiquidGlassTheme.colors.accent.blue,
                                    fontSize: LiquidGlassTheme.typography.sizes.sm,
                                  }}
                                >
                                  {folderScripts.length}
                                </Text>
                              </View>
                            )}
                          </BlurView>
                        </View>
                      </>
                    )}
                  </View>
                );

                // Handle press action
                const handleFolderPress = () => {
                  if (selectionMode) {
                    handleToggleSelection(folder.id, 'folder');
                  } else {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    navigation.navigate("FolderView", { folderId: folder.id });
                  }
                };

                // When in selection mode, render without ContextMenu
                if (selectionMode) {
                  return (
                    <Animated.View
                      key={folder.id}
                      ref={(ref) => {
                        folderRefs[folder.id] = ref;
                      }}
                      style={{
                        width: viewMode === 'grid' ? '47%' : '100%',
                        transform: [{ scale: folderScales[folder.id] }],
                      }}
                      collapsable={false}
                    >
                      <Pressable onPress={handleFolderPress}>
                        {({ pressed }) => renderFolderContent(pressed)}
                      </Pressable>
                    </Animated.View>
                  );
                }

                // Normal mode with ContextMenu
                return (
                  <Animated.View
                    key={folder.id}
                    ref={(ref) => {
                      folderRefs[folder.id] = ref;
                    }}
                    style={{
                      width: viewMode === 'grid' ? '47%' : '100%',
                      transform: [{ scale: folderScales[folder.id] }],
                    }}
                    collapsable={false}
                  >
                    <ContextMenu.Root>
                      <ContextMenu.Trigger>
                        <Pressable
                          onPress={handleFolderPress}
                          onLongPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                          }}
                        >
                          {({ pressed }) => renderFolderContent(pressed)}
                        </Pressable>
                      </ContextMenu.Trigger>

                      <ContextMenu.Content>
                        <ContextMenu.Item
                          key="select"
                          onSelect={() => {
                            handleEnterSelectionMode(folder.id, 'folder');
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
                            handleRenameFolder(folder.id, folder.name);
                          }}
                        >
                          <ContextMenu.ItemTitle>Rename</ContextMenu.ItemTitle>
                          <ContextMenu.ItemIcon ios={{ name: 'pencil' }} />
                        </ContextMenu.Item>

                        <ContextMenu.Separator />

                        <ContextMenu.Item
                          key="delete"
                          destructive
                          onSelect={() => {
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                            handleDeleteFolder(folder.id, folder.name);
                          }}
                        >
                          <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
                          <ContextMenu.ItemIcon ios={{ name: 'trash' }} />
                        </ContextMenu.Item>
                      </ContextMenu.Content>
                    </ContextMenu.Root>
                  </Animated.View>
                );
              })}
            </View>
          )}
        </View>

        {/* Scripts Section */}
        <View className="px-6 pt-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text
              className="font-bold"
              style={{
                fontSize: LiquidGlassTheme.typography.sizes.lg,
                color: textPrimary,
              }}
            >
              Scripts
            </Text>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger>
                <View
                  className="w-8 h-8 rounded-full items-center justify-center"
                  style={{ backgroundColor: "#FF9800" }}
                >
                  <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
                </View>
              </DropdownMenu.Trigger>

              <DropdownMenu.Content>
                <DropdownMenu.Item
                  key="record-no-script"
                  onSelect={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // Navigate to Record screen at root level
                    const root = navigation.getParent()?.getParent();
                    if (root) {
                      root.navigate("Record");
                    } else {
                      console.warn("[ProjectsScreen] Could not access root navigator");
                    }
                  }}
                >
                  <DropdownMenu.ItemTitle>Record No Script</DropdownMenu.ItemTitle>
                  <DropdownMenu.ItemIcon ios={{ name: 'video' }} />
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  key="import-video"
                  onSelect={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    navigation.navigate("ImportVideo");
                  }}
                >
                  <DropdownMenu.ItemTitle>Import Video</DropdownMenu.ItemTitle>
                  <DropdownMenu.ItemIcon ios={{ name: 'square.and.arrow.down' }} />
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  key="ai-magic-writer"
                  onSelect={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // Navigate to NewScript screen at root level
                    const root = navigation.getParent()?.getParent();
                    if (root) {
                      root.navigate("NewScript", { openAIWriter: true });
                    } else {
                      console.warn("[ProjectsScreen] Could not access root navigator");
                    }
                  }}
                >
                  <DropdownMenu.ItemTitle>AI Magic Writer</DropdownMenu.ItemTitle>
                  <DropdownMenu.ItemIcon ios={{ name: 'sparkles' }} />
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  key="new-script"
                  onSelect={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // Navigate to NewScript screen at root level
                    const root = navigation.getParent()?.getParent();
                    if (root) {
                      root.navigate("NewScript");
                    } else {
                      console.warn("[ProjectsScreen] Could not access root navigator");
                    }
                  }}
                >
                  <DropdownMenu.ItemTitle>New Script</DropdownMenu.ItemTitle>
                  <DropdownMenu.ItemIcon ios={{ name: 'pencil' }} />
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </View>

          {organizedScripts.withoutFolder.length === 0 && filteredAndSortedScripts.length === 0 ? (
            <View className="items-center mt-16 px-6">
              <View
                className="w-20 h-20 rounded-3xl items-center justify-center mb-4"
                style={{
                  backgroundColor: cardBg,
                  borderWidth: 1,
                  borderColor: cardBorder,
                }}
              >
                <Grid2x2 size={32} color={emptyStateIconColor} strokeWidth={2} />
              </View>
              <Text
                className="text-center mb-2"
                style={{
                  color: textPrimary,
                  fontSize: LiquidGlassTheme.typography.sizes.md,
                  fontWeight: "600",
                }}
              >
                No scripts yet
              </Text>
              <Text
                className="text-center"
                style={{
                  color: textTertiary,
                  fontSize: LiquidGlassTheme.typography.sizes.sm,
                }}
              >
                Tap the + button to create your first script
              </Text>
            </View>
          ) : organizedScripts.withoutFolder.length === 0 ? (
            <Text
              className="text-center py-4"
              style={{
                color: textTertiary,
                fontSize: LiquidGlassTheme.typography.sizes.sm,
              }}
            >
              {searchQuery ? 'No scripts found' : 'All scripts are in folders'}
            </Text>
          ) : (
            <View className={viewMode === 'grid' ? 'flex-row flex-wrap' : ''} style={viewMode === 'grid' ? { gap: 12 } : {}}>
              {organizedScripts.withoutFolder.map(renderProjectCard)}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar - Shows when in selection mode - Minimalistic pill design */}
      {selectionMode && (
        <View
          className="absolute left-0 right-0 items-center"
          style={{
            bottom: insets.bottom + 75, // Position above the bottom tab bar
          }}
        >
          {/* Minimalistic pill-shaped action bar */}
          <View
            className="rounded-full overflow-hidden"
            style={{
              backgroundColor: isDark ? "rgba(30, 30, 30, 0.95)" : "rgba(242, 242, 247, 0.95)",
              borderWidth: 1,
              borderColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.1)",
            }}
          >
            <BlurView intensity={80} tint={blurTint} className="flex-row items-center">
              {/* Share Button */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Implement share functionality
                  Alert.alert('Share', 'Share functionality coming soon');
                }}
                className="items-center justify-center"
                style={{ width: 80, height: 56 }}
              >
                <Share2 size={24} color={isDark ? "#8E8E93" : "#6E6E73"} strokeWidth={2} />
              </Pressable>

              {/* Separator */}
              <View style={{ width: 1, height: 32, backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)" }} />

              {/* Move to Folder Button */}
              {selectedProjects.size > 0 && selectedFolders.size === 0 ? (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <Pressable
                      className="items-center justify-center"
                      style={{ width: 80, height: 56 }}
                      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                    >
                      <Folder size={24} color={isDark ? "#8E8E93" : "#6E6E73"} strokeWidth={2} />
                    </Pressable>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Content>
                    <DropdownMenu.Label>Move to Folder</DropdownMenu.Label>

                    <DropdownMenu.Item
                      key="home-folder"
                      onSelect={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        handleMoveSelectedToFolder('');
                      }}
                    >
                      <DropdownMenu.ItemTitle>Home folder</DropdownMenu.ItemTitle>
                      <DropdownMenu.ItemIcon ios={{ name: 'house' }} />
                    </DropdownMenu.Item>

                    {folders.map((folder) => (
                      <DropdownMenu.Item
                        key={folder.id}
                        onSelect={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          handleMoveSelectedToFolder(folder.id);
                        }}
                      >
                        <DropdownMenu.ItemTitle>{folder.name}</DropdownMenu.ItemTitle>
                        <DropdownMenu.ItemIcon ios={{ name: 'folder' }} />
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              ) : (
                <Pressable
                  className="items-center justify-center"
                  style={{ width: 80, height: 56 }}
                  disabled
                >
                  <Folder size={24} color={isDark ? "rgba(142, 142, 147, 0.3)" : "rgba(110, 110, 115, 0.3)"} strokeWidth={2} />
                </Pressable>
              )}

              {/* Separator */}
              <View style={{ width: 1, height: 32, backgroundColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)" }} />

              {/* Delete Button */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleDeleteSelected();
                }}
                className="items-center justify-center"
                style={{ width: 80, height: 56 }}
              >
                <Trash2 size={24} color="#FF3B30" strokeWidth={2} />
              </Pressable>
            </BlurView>
          </View>

          {/* Cancel button below the action bar */}
          <Pressable
            onPress={handleExitSelectionMode}
            className="mt-3 px-4 py-2"
          >
            <Text
              className="font-semibold"
              style={{
                fontSize: 15,
                color: "#007AFF",
              }}
            >
              Cancel
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
