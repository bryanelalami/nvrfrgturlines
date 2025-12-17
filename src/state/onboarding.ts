import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserPreferences {
  primaryUseCase: string[];
  experienceLevel: string;
  contentType: string[];
  referralSource?: string;
}

interface OnboardingState {
  hasSeenOnboarding: boolean;
  userPreferences: UserPreferences | null;
  setHasSeenOnboarding: (value: boolean) => void;
  setUserPreferences: (preferences: UserPreferences) => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasSeenOnboarding: false,
      userPreferences: null,
      setHasSeenOnboarding: (value) => set({ hasSeenOnboarding: value }),
      setUserPreferences: (preferences) => set({ userPreferences: preferences }),
    }),
    {
      name: "onboarding-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
