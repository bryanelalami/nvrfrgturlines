import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { LiquidGlassTheme } from '../theme/liquidGlass';
import * as Haptics from 'expo-haptics';
import { Music, Video, Image, FileText } from 'lucide-react-native';

interface LargeHeaderDemoScreenProps {
  navigation?: any;
}

export default function LargeHeaderDemoScreen({ navigation }: LargeHeaderDemoScreenProps) {
  const mediaItems = [
    { id: '1', title: 'Summer Vacation 2024', type: 'Video', icon: Video, duration: '2:45' },
    { id: '2', title: 'Wedding Highlights', type: 'Video', icon: Video, duration: '5:12' },
    { id: '3', title: 'Birthday Party', type: 'Video', icon: Video, duration: '3:28' },
    { id: '4', title: 'Travel Vlog', type: 'Video', icon: Video, duration: '8:15' },
    { id: '5', title: 'Product Review', type: 'Video', icon: Video, duration: '4:32' },
    { id: '6', title: 'Music Cover', type: 'Audio', icon: Music, duration: '3:45' },
    { id: '7', title: 'Podcast Episode', type: 'Audio', icon: Music, duration: '45:20' },
    { id: '8', title: 'Photo Album', type: 'Images', icon: Image, duration: '24 photos' },
    { id: '9', title: 'Script Draft', type: 'Document', icon: FileText, duration: '2 pages' },
    { id: '10', title: 'Tutorial Series', type: 'Video', icon: Video, duration: '12:08' },
  ];

  const handleItemPress = (item: typeof mediaItems[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    console.log('Selected:', item.title);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <Text style={styles.description}>
        This screen demonstrates the Large Header Title feature with headerLargeTitle and headerTransparent enabled.
      </Text>

      {mediaItems.map((item) => {
        const IconComponent = item.icon;
        return (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed
            ]}
            onPress={() => handleItemPress(item)}
          >
            <View style={styles.iconContainer}>
              <IconComponent size={24} color={LiquidGlassTheme.colors.accent.blue} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <View style={styles.cardMeta}>
                <Text style={styles.cardType}>{item.type}</Text>
                <View style={styles.dot} />
                <Text style={styles.cardDuration}>{item.duration}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: LiquidGlassTheme.spacing.lg,
    paddingTop: LiquidGlassTheme.spacing.md,
  },
  description: {
    fontSize: 15,
    color: LiquidGlassTheme.colors.text.secondary,
    lineHeight: 22,
    marginBottom: LiquidGlassTheme.spacing['2xl'],
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LiquidGlassTheme.colors.glass.light,
    borderRadius: LiquidGlassTheme.borderRadius.lg,
    borderWidth: 1,
    borderColor: LiquidGlassTheme.colors.border.subtle,
    padding: LiquidGlassTheme.spacing.lg,
    marginBottom: LiquidGlassTheme.spacing.md,
  },
  cardPressed: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LiquidGlassTheme.spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: LiquidGlassTheme.colors.text.primary,
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardType: {
    fontSize: 14,
    color: LiquidGlassTheme.colors.text.secondary,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: LiquidGlassTheme.colors.text.tertiary,
    marginHorizontal: 6,
  },
  cardDuration: {
    fontSize: 14,
    color: LiquidGlassTheme.colors.text.secondary,
  },
  spacer: {
    height: 40,
  },
});
