import React from "react";
import { View, Text, Pressable, Modal, ScrollView } from "react-native";
import { BlurView } from "expo-blur";
import { Folder, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { LiquidGlassTheme } from "../theme/liquidGlass";
import { Folder as FolderType } from "../state/folders";

interface FolderSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  folders: FolderType[];
  onSelectFolder: (folderId: string | null) => void;
  isDark: boolean;
}

export function FolderSelectionModal({
  visible,
  onClose,
  folders,
  onSelectFolder,
  isDark,
}: FolderSelectionModalProps) {
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBg = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
  const cardBgPressed = isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;

  const handleSelect = (folderId: string | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectFolder(folderId);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 justify-center px-6"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onPress={onClose}
      >
        <Pressable onPress={(e) => e.stopPropagation()}>
          <BlurView
            intensity={80}
            tint={blurTint}
            className="rounded-3xl overflow-hidden"
            style={{
              backgroundColor: cardBg,
              ...LiquidGlassTheme.shadows.lg,
              maxHeight: "70%",
            }}
          >
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 py-4 border-b" style={{ borderBottomColor: "rgba(255, 255, 255, 0.1)" }}>
              <Text
                className="font-semibold"
                style={{
                  fontSize: LiquidGlassTheme.typography.sizes.lg,
                  color: textPrimary,
                }}
              >
                Move to Folder
              </Text>
              <Pressable onPress={onClose} className="p-1">
                <X size={24} color={textSecondary} strokeWidth={2} />
              </Pressable>
            </View>

            {/* Folders List */}
            <ScrollView className="max-h-96">
              {/* No Folder Option */}
              <Pressable onPress={() => handleSelect(null)}>
                {({ pressed }) => (
                  <View
                    className="flex-row items-center px-4 py-4"
                    style={{
                      backgroundColor: pressed ? cardBgPressed : "transparent",
                    }}
                  >
                    <View
                      className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
                    >
                      <Folder size={20} color={textSecondary} strokeWidth={2} />
                    </View>
                    <Text
                      className="font-medium"
                      style={{
                        fontSize: LiquidGlassTheme.typography.sizes.md,
                        color: textPrimary,
                      }}
                    >
                      No Folder
                    </Text>
                  </View>
                )}
              </Pressable>

              {/* Separator */}
              {folders.length > 0 && (
                <View className="h-px mx-4 my-2" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }} />
              )}

              {/* Folder Options */}
              {folders.map((folder) => (
                <Pressable key={folder.id} onPress={() => handleSelect(folder.id)}>
                  {({ pressed }) => (
                    <View
                      className="flex-row items-center px-4 py-4"
                      style={{
                        backgroundColor: pressed ? cardBgPressed : "transparent",
                      }}
                    >
                      <View
                        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                        style={{ backgroundColor: "rgba(255, 152, 0, 0.15)" }}
                      >
                        <Folder size={20} color="#FF9800" strokeWidth={2} />
                      </View>
                      <View className="flex-1">
                        <Text
                          className="font-medium"
                          style={{
                            fontSize: LiquidGlassTheme.typography.sizes.md,
                            color: textPrimary,
                          }}
                        >
                          {folder.name}
                        </Text>
                        <Text
                          className="text-sm mt-0.5"
                          style={{ color: textSecondary }}
                        >
                          {folder.scriptIds.length} script{folder.scriptIds.length !== 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </BlurView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
