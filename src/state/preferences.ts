import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type BackgroundStyle = "moodSolid" | "paletteGradient";
export type ColorScheme = "light" | "dark" | "auto";

interface PreferencesState {
  backgroundStyle: BackgroundStyle;
  reduceMotion: boolean;
  colorScheme: ColorScheme;
  effectiveColorScheme: "light" | "dark"; // The actual scheme being used
  profilePictureUri: string | null; // URI of the profile picture
  setBackgroundStyle: (style: BackgroundStyle) => void;
  setReduceMotion: (value: boolean) => void;
  setColorScheme: (scheme: ColorScheme) => void;
  setEffectiveColorScheme: (scheme: "light" | "dark") => void;
  setProfilePicture: (uri: string | null) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      backgroundStyle: "moodSolid",
      reduceMotion: false,
      colorScheme: "auto", // Default to auto to follow system
      effectiveColorScheme: "dark",
      profilePictureUri: null,
      setBackgroundStyle: (style) => set({ backgroundStyle: style }),
      setReduceMotion: (value) => set({ reduceMotion: value }),
      setColorScheme: (scheme) => set({ colorScheme: scheme }),
      setEffectiveColorScheme: (scheme) => set({ effectiveColorScheme: scheme }),
      setProfilePicture: (uri) => set({ profilePictureUri: uri }),
    }),
    {
      name: "preferences-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        backgroundStyle: s.backgroundStyle,
        reduceMotion: s.reduceMotion,
        colorScheme: s.colorScheme,
        profilePictureUri: s.profilePictureUri,
      }),
    }
  )
);
