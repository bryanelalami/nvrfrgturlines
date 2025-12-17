import { create } from 'zustand';
import { signIn, signUp, signOut, getCurrentUser, updateUserProfile, deleteAccount } from '../services/authService';

interface User {
  id: string;
  email: string;
  name: string | null;
  emailVerified: boolean | null;
}

interface Session {
  id: string;
  expiresAt: Date;
}

interface AuthState {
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
  updateProfile: (data: { name?: string; email?: string }) => Promise<void>;
  removeAccount: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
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
      const result = await getCurrentUser();

      if (result) {
        set({
          user: result.user,
          session: result.session,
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
      const result = await signIn(email, password);

      set({
        user: result.user,
        session: result.session,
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
      const result = await signUp(email, password, name);

      set({
        user: result.user,
        session: result.session,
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
      await signOut();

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
  updateProfile: async (data: { name?: string; email?: string }) => {
    try {
      const { user } = get();
      if (!user) {
        throw new Error('No user logged in');
      }

      set({ isLoading: true, error: null });
      await updateUserProfile(user.id, data);

      set({
        user: { ...user, ...data },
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
   * Delete user account
   */
  removeAccount: async () => {
    try {
      const { user } = get();
      if (!user) {
        throw new Error('No user logged in');
      }

      set({ isLoading: true });
      await deleteAccount(user.id);

      set({
        user: null,
        session: null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error deleting account:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to delete account',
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

