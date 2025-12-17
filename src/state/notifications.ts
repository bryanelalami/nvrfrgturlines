import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";

export type NotificationType =
  | "project_update"
  | "video_complete"
  | "ai_generation"
  | "collaboration"
  | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: number;
  read: boolean;
  actionUrl?: string; // Optional navigation path
  metadata?: Record<string, any>; // Additional data like projectId, videoId, etc.
}

interface NotificationsState {
  notifications: Record<string, Notification>;

  // Actions
  addNotification: (notification: Omit<Notification, "id" | "createdAt" | "read">) => string;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;

  // Getters
  getCurrentNotifications: () => Notification[];
  getPastNotifications: () => Notification[];
  getUnreadCount: () => number;
}

// Consider notifications "past" if they're older than 24 hours or already read
const CURRENT_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 hours

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: {},

      addNotification: (notification) => {
        const id = uuidv4();
        const newNotification: Notification = {
          ...notification,
          id,
          createdAt: Date.now(),
          read: false,
        };

        console.log('📬 [Notifications] Adding notification:', {
          id,
          type: notification.type,
          title: notification.title,
          message: notification.message
        });

        set((state) => {
          const updated = {
            notifications: {
              ...state.notifications,
              [id]: newNotification,
            },
          };
          console.log('📬 [Notifications] Store updated. Total notifications:', Object.keys(updated.notifications).length);
          return updated;
        });

        return id;
      },

      markAsRead: (id) => {
        set((state) => ({
          notifications: {
            ...state.notifications,
            [id]: {
              ...state.notifications[id],
              read: true,
            },
          },
        }));
      },

      markAllAsRead: () => {
        set((state) => {
          const updated: Record<string, Notification> = {};
          Object.entries(state.notifications).forEach(([id, notification]) => {
            updated[id] = { ...notification, read: true };
          });
          return { notifications: updated };
        });
      },

      deleteNotification: (id) => {
        set((state) => {
          const { [id]: removed, ...rest } = state.notifications;
          return { notifications: rest };
        });
      },

      clearAllNotifications: () => {
        set({ notifications: {} });
      },

      getCurrentNotifications: () => {
        const now = Date.now();
        const all = Object.values(get().notifications);
        return all
          .filter((n) => !n.read && (now - n.createdAt < CURRENT_THRESHOLD_MS))
          .sort((a, b) => b.createdAt - a.createdAt);
      },

      getPastNotifications: () => {
        const now = Date.now();
        const all = Object.values(get().notifications);
        return all
          .filter((n) => n.read || (now - n.createdAt >= CURRENT_THRESHOLD_MS))
          .sort((a, b) => b.createdAt - a.createdAt);
      },

      getUnreadCount: () => {
        const now = Date.now();
        return Object.values(get().notifications).filter(
          (n) => !n.read && (now - n.createdAt < CURRENT_THRESHOLD_MS)
        ).length;
      },
    }),
    {
      name: "notifications-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
