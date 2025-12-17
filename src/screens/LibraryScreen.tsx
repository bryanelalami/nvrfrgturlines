import React from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLibraryStore } from "../state/library";
import { usePreferencesStore } from "../state/preferences";

export default function LibraryScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const scripts = Object.values(useLibraryStore((s) => s.scripts)).sort((a,b)=>b.createdAt-a.createdAt);
  const setActiveScript = useLibraryStore((s) => s.setActiveScript);

  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Dynamic color variables
  const bgColor = isDark ? "#111827" : "#F9FAFB";
  const textColor = isDark ? "#FFFFFF" : "#111827";
  const textSecondaryColor = isDark ? "#9CA3AF" : "#6B7280";
  const separatorColor = isDark ? "#374151" : "#E5E7EB";
  const emptyIconColor = isDark ? "#6B7280" : "#9CA3AF";

  return (
    <View className="flex-1" style={{ paddingTop: insets.top, backgroundColor: bgColor }}>
      <FlatList
        data={scripts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16, paddingTop: 8 }}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: separatorColor }} />}
        ListEmptyComponent={() => (
          <View className="items-center mt-24 px-6">
            <Ionicons name="library-outline" size={36} color={emptyIconColor} />
            <Text className="mt-3 text-center" style={{ color: textSecondaryColor }}>No scripts yet. Generate one in Prompter.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable
            className="py-4"
            onPress={() => {
              setActiveScript(item.id);
              navigation.navigate("PrompterTab");
            }}
          >
            <Text className="font-semibold text-base" style={{ color: textColor }} numberOfLines={1}>{item.title}</Text>
            <Text className="text-sm" style={{ color: textSecondaryColor }}>{new Date(item.createdAt).toLocaleString()}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
