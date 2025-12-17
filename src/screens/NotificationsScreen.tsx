import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Bell, BellOff, CheckCheck, Trash2, Video, Sparkles, FolderOpen, Users, Settings, ChevronLeft } from 'lucide-react-native';
import { useNotificationsStore, Notification, NotificationType } from '../state/notifications';
import { usePreferencesStore } from '../state/preferences';
import { LiquidGlassTheme } from '../theme/liquidGlass';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  Layout,
  withSpring,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TabType = 'current' | 'past';

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'video_complete':
      return Video;
    case 'ai_generation':
      return Sparkles;
    case 'project_update':
      return FolderOpen;
    case 'collaboration':
      return Users;
    case 'system':
      return Settings;
    default:
      return Bell;
  }
};

const getNotificationColor = (type: NotificationType) => {
  switch (type) {
    case 'video_complete':
      return LiquidGlassTheme.colors.system.green;
    case 'ai_generation':
      return LiquidGlassTheme.colors.accent.blue;
    case 'project_update':
      return LiquidGlassTheme.colors.system.orange;
    case 'collaboration':
      return '#BF5AF2'; // Purple
    case 'system':
      return LiquidGlassTheme.colors.text.secondary;
    default:
      return LiquidGlassTheme.colors.accent.blue;
  }
};

const formatTimestamp = (timestamp: number) => {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: new Date(timestamp).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  }
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

const NotificationCard = ({
  notification,
  onPress,
  onDelete
}: {
  notification: Notification;
  onPress: () => void;
  onDelete: () => void;
}) => {
  const Icon = getNotificationIcon(notification.type);
  const iconColor = getNotificationColor(notification.type);

  return (
    <AnimatedPressable
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      layout={Layout.springify()}
      onPress={onPress}
      className="mb-3"
    >
      <View
        style={{
          backgroundColor: notification.read
            ? LiquidGlassTheme.colors.glass.light
            : 'rgba(0, 122, 255, 0.12)',
          borderColor: notification.read
            ? LiquidGlassTheme.colors.border.subtle
            : 'rgba(0, 122, 255, 0.3)',
          borderWidth: 1,
          borderRadius: LiquidGlassTheme.borderRadius.xl,
          padding: LiquidGlassTheme.spacing.lg,
        }}
      >
        <View className="flex-row items-start">
          {/* Icon */}
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: `${iconColor}20`,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: LiquidGlassTheme.spacing.md,
            }}
          >
            <Icon size={22} color={iconColor} />
          </View>

          {/* Content */}
          <View className="flex-1">
            <View className="flex-row items-start justify-between mb-1">
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: LiquidGlassTheme.colors.text.primary,
                  flex: 1,
                  marginRight: 8,
                }}
                numberOfLines={2}
              >
                {notification.title}
              </Text>

              {/* Unread indicator */}
              {!notification.read && (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: LiquidGlassTheme.colors.accent.blue,
                    marginTop: 4,
                  }}
                />
              )}
            </View>

            <Text
              style={{
                fontSize: 14,
                color: LiquidGlassTheme.colors.text.secondary,
                lineHeight: 20,
                marginBottom: LiquidGlassTheme.spacing.sm,
              }}
              numberOfLines={2}
            >
              {notification.message}
            </Text>

            <View className="flex-row items-center justify-between">
              <Text
                style={{
                  fontSize: 13,
                  color: LiquidGlassTheme.colors.text.tertiary,
                }}
              >
                {formatTimestamp(notification.createdAt)}
              </Text>

              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                hitSlop={8}
                style={{
                  padding: 4,
                }}
              >
                <Trash2 size={16} color={LiquidGlassTheme.colors.text.tertiary} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
};

const EmptyState = ({ type }: { type: TabType }) => (
  <View
    className="flex-1 items-center justify-center"
    style={{ paddingVertical: LiquidGlassTheme.spacing['5xl'] }}
  >
    {type === 'current' ? (
      <BellOff size={48} color={LiquidGlassTheme.colors.text.quaternary} />
    ) : (
      <Bell size={48} color={LiquidGlassTheme.colors.text.quaternary} />
    )}
    <Text
      style={{
        fontSize: 18,
        fontWeight: '600',
        color: LiquidGlassTheme.colors.text.secondary,
        marginTop: LiquidGlassTheme.spacing.lg,
        marginBottom: LiquidGlassTheme.spacing.xs,
      }}
    >
      {type === 'current' ? 'No New Notifications' : 'No Past Notifications'}
    </Text>
    <Text
      style={{
        fontSize: 14,
        color: LiquidGlassTheme.colors.text.tertiary,
        textAlign: 'center',
        paddingHorizontal: LiquidGlassTheme.spacing['3xl'],
      }}
    >
      {type === 'current'
        ? "You're all caught up! New notifications will appear here."
        : "Your read and older notifications will appear here."}
    </Text>
  </View>
);

export default function NotificationsScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<TabType>('current');
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  // Get theme
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  // Dynamic theme colors
  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.6)";
  const cardBorder = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";
  const blurTint = isDark ? "dark" : "light" as const;
  const headerBg = isDark ? "rgba(0, 0, 0, 0.5)" : "rgba(255, 255, 255, 0.5)";

  // Subscribe to the notifications object so component re-renders when it changes
  const notifications = useNotificationsStore((s) => s.notifications);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationsStore((s) => s.deleteNotification);

  // Compute current and past notifications from the notifications object
  const now = Date.now();
  const CURRENT_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 hours
  const allNotifications = Object.values(notifications);

  const currentNotifications = allNotifications
    .filter((n) => !n.read && (now - n.createdAt < CURRENT_THRESHOLD_MS))
    .sort((a, b) => b.createdAt - a.createdAt);

  const pastNotifications = allNotifications
    .filter((n) => n.read || (now - n.createdAt >= CURRENT_THRESHOLD_MS))
    .sort((a, b) => b.createdAt - a.createdAt);

  const unreadCount = allNotifications.filter((n) => !n.read).length;

  const activeNotifications = activeTab === 'current' ? currentNotifications : pastNotifications;

  // Debug logging
  console.log('🔔 [NotificationsScreen] Render:', {
    totalNotifications: allNotifications.length,
    currentNotifications: currentNotifications.length,
    pastNotifications: pastNotifications.length,
    unreadCount,
    activeTab
  });

  const handleTabSwitch = useCallback((tab: TabType) => {
    if (tab !== activeTab) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setActiveTab(tab);
    }
  }, [activeTab]);

  const handleNotificationPress = useCallback((notification: Notification) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!notification.read) {
      markAsRead(notification.id);
    }
    // TODO: Handle navigation based on actionUrl
  }, [markAsRead]);

  const handleDelete = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    deleteNotification(id);
  }, [deleteNotification]);

  const handleMarkAllAsRead = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markAllAsRead();
  }, [markAllAsRead]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      {/* Header with Liquid Glass */}
      <BlurView
        intensity={60}
        tint={blurTint}
        style={{
          paddingTop: insets.top + 12,
          backgroundColor: headerBg,
          borderBottomWidth: 1,
          borderBottomColor: cardBorder,
        }}
      >
        <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
          {/* Header Row - Back, Title, Mark All Read */}
          <View className="mb-6 flex-row items-center justify-between">
            {/* Back Button */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.goBack();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                flexDirection: 'row',
                alignItems: 'center',
              })}
            >
              <ChevronLeft size={28} color="#007AFF" strokeWidth={2.5} />
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: '400',
                  color: '#007AFF',
                  marginLeft: -4,
                }}
              >
                Projects
              </Text>
            </Pressable>

            {/* Title */}
            <Text
              className="font-semibold flex-1 text-center"
              style={{ fontSize: LiquidGlassTheme.typography.sizes.xl, color: textPrimary, marginHorizontal: 12 }}
            >
              Notifications
            </Text>

            {/* Mark All Read Button */}
            {unreadCount > 0 && activeTab === 'current' ? (
              <Pressable
                onPress={handleMarkAllAsRead}
                hitSlop={8}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View className="flex-row items-center">
                  <CheckCheck size={18} color={LiquidGlassTheme.colors.accent.blue} />
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: LiquidGlassTheme.colors.accent.blue,
                      marginLeft: 6,
                    }}
                  >
                    All Read
                  </Text>
                </View>
              </Pressable>
            ) : (
              <View style={{ width: 60 }} />
            )}
          </View>

          {/* Tab Selector */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: LiquidGlassTheme.colors.glass.light,
              borderRadius: LiquidGlassTheme.borderRadius.lg,
              padding: 4,
            }}
          >
            <Pressable
              onPress={() => handleTabSwitch('current')}
              style={{
                flex: 1,
                paddingVertical: LiquidGlassTheme.spacing.sm,
                borderRadius: LiquidGlassTheme.borderRadius.md,
                backgroundColor: activeTab === 'current'
                  ? LiquidGlassTheme.colors.accent.blue
                  : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  color: activeTab === 'current'
                    ? '#FFFFFF'
                    : LiquidGlassTheme.colors.text.secondary,
                }}
              >
                Current
                {unreadCount > 0 && activeTab === 'current' && ` (${unreadCount})`}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleTabSwitch('past')}
              style={{
                flex: 1,
                paddingVertical: LiquidGlassTheme.spacing.sm,
                borderRadius: LiquidGlassTheme.borderRadius.md,
                backgroundColor: activeTab === 'past'
                  ? LiquidGlassTheme.colors.accent.blue
                  : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  color: activeTab === 'past'
                    ? '#FFFFFF'
                    : LiquidGlassTheme.colors.text.secondary,
                }}
              >
                Past
              </Text>
            </Pressable>
          </View>
        </View>
      </BlurView>

      {/* Notifications List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: LiquidGlassTheme.spacing['2xl'],
          paddingTop: LiquidGlassTheme.spacing.md,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={LiquidGlassTheme.colors.accent.blue}
          />
        }
      >
        {activeNotifications.length === 0 ? (
          <EmptyState type={activeTab} />
        ) : (
          activeNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onPress={() => handleNotificationPress(notification)}
              onDelete={() => handleDelete(notification.id)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
