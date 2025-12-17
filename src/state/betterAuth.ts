/**
 * Better Auth State Management with Zustand
 * 
 * This replaces the custom auth store with Better Auth integration
 */

import { create } from 'zustand';
import { auth } from '../lib/auth-client';

interface User {
  id: string;
  email: string;
  name: string | null;
  emailVerified: boolean;
  image?: string;
}

interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
}

interface BetterAuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: { name?: string; image?: string }) => Promise<void>;
  clearError: () => void;
}

export const useBetterAuthStore = create<BetterAuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  /**
   * Initialize auth state by checking for existing session
   */
  initialize: async () => {
    try {
      set({ isLoading: true });
      const session = await auth.getSession();

      if (session?.user) {
        set({
          user: session.user as User,
          session: session.session as Session,
          isInitialized: true,
          isLoading: false,
        });
      } else {
        set({
          user: null,
          session: null,
          isInitialized: true,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to initialize',
        isInitialized: true,
        isLoading: false,
      });
    }
  },

  /**
   * Login with email and password
   */
  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });
      const result = await auth.signIn(email, password);

      if (result.error) {
        throw new Error(result.error.message);
      }

      // Fetch updated session
      const session = await auth.getSession();

      set({
        user: session?.user as User || null,
        session: session?.session as Session || null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error logging in:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to login',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Register new user
   */
  register: async (email: string, password: string, name?: string) => {
    try {
      set({ isLoading: true, error: null });
      const result = await auth.signUp(email, password, name);

      if (result.error) {
        throw new Error(result.error.message);
      }

      // Fetch updated session
      const session = await auth.getSession();

      set({
        user: session?.user as User || null,
        session: session?.session as Session || null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error registering:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to register',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Logout current user
   */
  logout: async () => {
    try {
      set({ isLoading: true });
      await auth.signOut();

      set({
        user: null,
        session: null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error logging out:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to logout',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: { name?: string; image?: string }) => {
    try {
      const { user } = get();
      if (!user) {
        throw new Error('No user logged in');
      }

      set({ isLoading: true, error: null });
      await auth.updateUser(data);

      // Fetch updated user data
      const session = await auth.getSession();

      set({
        user: session?.user as User || null,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to update profile',
        isLoading: false,
      });
      throw error;
    }
  },

  /**
   * Clear error state
   */
  clearError: () => {
    set({ error: null });
  },
}));

