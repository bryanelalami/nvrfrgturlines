import React from "react";
import { View, Text, Pressable, Modal } from "react-native";
import { BlurView } from "expo-blur";
import { CheckCircle, Share, Edit3, FolderInput, FileText, Trash2, ChevronRight } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { LiquidGlassTheme } from "../theme/liquidGlass";

interface ProjectActionModalProps {
  visible: boolean;
  onClose: () => void;
  projectTitle: string;
  onSelect: () => void;
  onExport: () => void;
  onRename: () => void;
  onMove: () => void;
  onProperties: () => void;
  onDelete: () => void;
  isDark: boolean;
}

export function ProjectActionModal({
  visible,
  onClose,
  projectTitle,
  onSelect,
  onExport,
  onRename,
  onMove,
  onProperties,
  onDelete,
  isDark,
}: ProjectActionModalProps) {
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBg = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";
  const cardBgPressed = isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;

  const handleAction = (action: () => void) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
    setTimeout(action, 100);
  };

  const ActionButton = ({
    icon: Icon,
    label,
    onPress,
    destructive = false,
    showChevron = false
  }: {
    icon: any;
    label: string;
    onPress: () => void;
    destructive?: boolean;
    showChevron?: boolean;
  }) => (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View
          className="flex-row items-center px-4 py-4"
          style={{
            backgroundColor: pressed ? cardBgPressed : "transparent",
          }}
        >
          <View className="w-8 items-start">
            <Icon
              size={22}
              color={destructive ? "#FF3B30" : textPrimary}
              strokeWidth={2}
            />
          </View>
          <Text
            className="flex-1 font-medium ml-3"
            style={{
              fontSize: LiquidGlassTheme.typography.sizes.md,
              color: destructive ? "#FF3B30" : textPrimary,
            }}
          >
            {label}
          </Text>
          {showChevron && (
            <ChevronRight size={20} color={textSecondary} strokeWidth={2} />
          )}
        </View>
      )}
    </Pressable>
  );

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
            }}
          >
            {/* Header */}
            <View className="px-4 py-4 border-b" style={{ borderBottomColor: "rgba(255, 255, 255, 0.1)" }}>
              <Text
                className="font-semibold"
                numberOfLines={1}
                style={{
                  fontSize: LiquidGlassTheme.typography.sizes.md,
                  color: textPrimary,
                }}
              >
                {projectTitle}
              </Text>
            </View>

            {/* Actions */}
            <View>
              <ActionButton
                icon={CheckCircle}
                label="Select"
                onPress={() => handleAction(onSelect)}
              />
              <ActionButton
                icon={Share}
                label="Export"
                onPress={() => handleAction(onExport)}
                showChevron
              />
              <ActionButton
                icon={Edit3}
                label="Rename"
                onPress={() => handleAction(onRename)}
              />
              <ActionButton
                icon={FolderInput}
                label="Move"
                onPress={() => handleAction(onMove)}
                showChevron
              />
              <ActionButton
                icon={FileText}
                label="Properties"
                onPress={() => handleAction(onProperties)}
                showChevron
              />

              {/* Separator */}
              <View className="h-px mx-4 my-2" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }} />

              <ActionButton
                icon={Trash2}
                label="Delete"
                onPress={() => handleAction(onDelete)}
                destructive
              />
            </View>
          </BlurView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
