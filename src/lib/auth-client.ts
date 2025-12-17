/**
 * Better Auth Client for React Native
 * 
 * This connects your mobile app to the Better Auth backend
 */

import { createAuthClient } from "better-auth/react";
import type { Auth } from "../../server/auth";

// Configure your backend URL
// In production, use environment variables
const AUTH_URL = process.env.EXPO_PUBLIC_AUTH_URL || "http://localhost:3000";

export const authClient = createAuthClient<Auth>({
  baseURL: AUTH_URL,
  
  // Storage configuration for React Native
  storage: {
    get: async (key: string) => {
      // Use AsyncStorage or SecureStore for session storage
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem(key);
    },
    set: async (key: string, value: string) => {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem(key, value);
    },
    remove: async (key: string) => {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.removeItem(key);
    },
  },

  // Fetch configuration for React Native
  fetchOptions: {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  },
});

// Export hooks for use in components
export const {
  useSession,
  useSignIn,
  useSignUp,
  useSignOut,
  useUser,
  useUpdateUser,
} = authClient;

// Helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email: string, password: string, name?: string) => {
    return await authClient.signUp.email({
      email,
      password,
      name: name || undefined,
    });
  },

  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    return await authClient.signIn.email({
      email,
      password,
    });
  },

  // Sign out
  signOut: async () => {
    return await authClient.signOut();
  },

  // Get current session
  getSession: async () => {
    return await authClient.getSession();
  },

  // Update user profile
  updateUser: async (data: { name?: string; image?: string }) => {
    return await authClient.updateUser(data);
  },

  // Social sign in (when configured)
  signInWithGoogle: async () => {
    // For mobile, use expo-auth-session
    // This requires additional setup with redirect URLs
    return await authClient.signIn.social({
      provider: "google",
    });
  },

  signInWithApple: async () => {
    return await authClient.signIn.social({
      provider: "apple",
    });
  },
};

