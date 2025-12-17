import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";

interface SubtitleLanguageBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (language: string) => void;
}

const LANGUAGES = [
  { label: "English", value: "en" },
  { label: "Arabic", value: "ar" },
  { label: "Bulgarian", value: "bg" },
  { label: "Catalan", value: "ca" },
  { label: "Chinese (Simplified)", value: "zh-CN" },
  { label: "Chinese (Traditional)", value: "zh-TW" },
  { label: "Croatian", value: "hr" },
  { label: "Czech", value: "cs" },
  { label: "Danish", value: "da" },
  { label: "Dutch", value: "nl" },
  { label: "Finnish", value: "fi" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Greek", value: "el" },
  { label: "Hebrew", value: "he" },
  { label: "Hindi", value: "hi" },
  { label: "Hungarian", value: "hu" },
  { label: "Indonesian", value: "id" },
  { label: "Italian", value: "it" },
  { label: "Japanese", value: "ja" },
  { label: "Korean", value: "ko" },
  { label: "Malay", value: "ms" },
  { label: "Norwegian", value: "no" },
  { label: "Polish", value: "pl" },
  { label: "Portuguese", value: "pt" },
  { label: "Romanian", value: "ro" },
  { label: "Russian", value: "ru" },
  { label: "Slovak", value: "sk" },
  { label: "Spanish", value: "es" },
  { label: "Swedish", value: "sv" },
  { label: "Thai", value: "th" },
  { label: "Turkish", value: "tr" },
  { label: "Ukrainian", value: "uk" },
  { label: "Vietnamese", value: "vi" },
];

export default function SubtitleLanguageBottomSheet({
  isOpen,
  onClose,
  onSelect,
}: SubtitleLanguageBottomSheetProps) {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  // Snap points
  const snapPoints = useMemo(() => ["50%", "75%"], []);

  // Handle backdrop press
  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.8}
        pressBehavior="close"
      />
    ),
    []
  );

  // Handle language selection
  const handleLanguagePress = (value: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedLanguage(value);
  };

  // Handle select button
  const handleSelect = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSelect(selectedLanguage);
    handleClose();
  };

  // Handle close
  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetRef.current?.close();
    setTimeout(onClose, 300);
  };

  // Reset when opened
  React.useEffect(() => {
    if (isOpen) {
      bottomSheetRef.current?.snapToIndex(1); // Open to 75%
      setSelectedLanguage("en");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={1}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: "#2a2a2a",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      }}
      handleIndicatorStyle={{ backgroundColor: "rgba(255, 255, 255, 0.3)", width: 40, height: 4 }}
    >
      <BottomSheetView style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* Title */}
        <View style={{ paddingTop: 8, paddingBottom: 24, alignItems: "center" }}>
          <Text style={{ color: "#FFFFFF", fontSize: 22, fontWeight: "700" }}>
            Select language
          </Text>
        </View>

        {/* Language List */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {LANGUAGES.map((language, index) => {
            const isSelected = selectedLanguage === language.value;
            const isFirst = index === 0;

            return (
              <Pressable
                key={language.value}
                onPress={() => handleLanguagePress(language.value)}
                style={{
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  marginBottom: 2,
                  backgroundColor: isSelected ? "#4a4a4a" : "transparent",
                  borderRadius: isSelected ? 16 : 0,
                }}
              >
                <Text
                  style={{
                    color: isFirst && !isSelected ? "#FFFFFF" : isSelected ? "#FFFFFF" : "rgba(255, 255, 255, 0.5)",
                    fontSize: 18,
                    fontWeight: isSelected ? "600" : "400",
                    textAlign: "center",
                  }}
                >
                  {language.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Select Button - Fixed at bottom */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 20,
            backgroundColor: "#2a2a2a",
          }}
        >
          <Pressable
            onPress={handleSelect}
            style={{
              backgroundColor: "#F5A623",
              borderRadius: 20,
              paddingVertical: 18,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 20,
                fontWeight: "700",
              }}
            >
              Select
            </Text>
          </Pressable>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}
