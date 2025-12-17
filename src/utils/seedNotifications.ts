import { useNotificationsStore } from '../state/notifications';

/**
 * Helper function to seed the app with sample notifications for testing.
 * This can be called from the Profile screen or any other location during development.
 */
export const seedSampleNotifications = () => {
  const addNotification = useNotificationsStore.getState().addNotification;

  // Add some current (unread) notifications
  addNotification({
    type: 'video_complete',
    title: 'Video Export Complete',
    message: 'Your project "Summer Vlog 2025" has been successfully exported and is ready to share.',
  });

  addNotification({
    type: 'ai_generation',
    title: 'AI Script Generated',
    message: 'Your AI-powered script for "Product Launch Video" is ready to review.',
  });

  addNotification({
    type: 'project_update',
    title: 'New Take Added',
    message: 'A new take has been recorded for your project "Morning Routine".',
  });

  addNotification({
    type: 'collaboration',
    title: 'Team Invite',
    message: 'You have been invited to collaborate on "Marketing Campaign Q1".',
  });

  // Add some older notifications (these will appear as past after marking as read)
  const oldNotificationId1 = addNotification({
    type: 'system',
    title: 'Storage Optimization',
    message: 'Your storage has been optimized. Freed up 250 MB of space.',
  });

  const oldNotificationId2 = addNotification({
    type: 'video_complete',
    title: 'Export Complete',
    message: 'Video "Tutorial Part 1" has been exported successfully.',
  });

  // Mark some as read so they appear in "Past"
  const markAsRead = useNotificationsStore.getState().markAsRead;
  markAsRead(oldNotificationId1);
  markAsRead(oldNotificationId2);

  console.log('✅ Sample notifications seeded successfully!');
};

/**
 * Clear all notifications - useful for testing
 */
export const clearAllNotifications = () => {
  const clear = useNotificationsStore.getState().clearAllNotifications;
  clear();
  console.log('🗑️ All notifications cleared!');
};
