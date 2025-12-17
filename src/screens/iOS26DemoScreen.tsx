import React, { useState, useRef, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Switch, StyleSheet, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ContextMenu from 'zeego/context-menu';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { LiquidGlassTheme } from '../theme/liquidGlass';
import { Settings, Calendar, Bell, Moon } from 'lucide-react-native';

export default function IOS26DemoScreen() {
  // State for switches
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const [isDarkModeEnabled, setIsDarkModeEnabled] = useState(true);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(false);

  // State for date/time pickers
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Bottom sheet ref and snap points
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['25%', '50%', '90%'], []);

  const handleSheetChanges = useCallback((index: number) => {
    console.log('handleSheetChanges', index);
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const openBottomSheet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    bottomSheetRef.current?.expand();
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleTimeChange = (event: any, time?: Date) => {
    setShowTimePicker(false);
    if (time) {
      setSelectedTime(time);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000000' }} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Zeego Context Menu Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Context Menu</Text>
          <Text style={styles.sectionSubtitle}>Long press the card below</Text>

          <ContextMenu.Root>
            <ContextMenu.Trigger>
              <View style={styles.contextCard}>
                <Settings size={24} color={LiquidGlassTheme.colors.accent.blue} />
                <Text style={styles.cardTitle}>Long Press Me</Text>
                <Text style={styles.cardSubtitle}>Try the native context menu</Text>
              </View>
            </ContextMenu.Trigger>

            <ContextMenu.Content>
              <ContextMenu.Item
                key="edit"
                onSelect={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  console.log('Edit selected');
                }}
              >
                <ContextMenu.ItemTitle>Edit</ContextMenu.ItemTitle>
                <ContextMenu.ItemIcon
                  ios={{ name: 'pencil' }}
                />
              </ContextMenu.Item>

              <ContextMenu.Item
                key="share"
                onSelect={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  console.log('Share selected');
                }}
              >
                <ContextMenu.ItemTitle>Share</ContextMenu.ItemTitle>
                <ContextMenu.ItemIcon
                  ios={{ name: 'square.and.arrow.up' }}
                />
              </ContextMenu.Item>

              <ContextMenu.Item
                key="favorite"
                onSelect={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  console.log('Favorite selected');
                }}
              >
                <ContextMenu.ItemTitle>Add to Favorites</ContextMenu.ItemTitle>
                <ContextMenu.ItemIcon
                  ios={{ name: 'heart' }}
                />
              </ContextMenu.Item>

              <ContextMenu.Separator />

              <ContextMenu.Item
                key="delete"
                destructive
                onSelect={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                  console.log('Delete selected');
                }}
              >
                <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
                <ContextMenu.ItemIcon
                  ios={{ name: 'trash' }}
                />
              </ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Root>
        </View>

        {/* iOS Switch Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>iOS Switches</Text>
          <Text style={styles.sectionSubtitle}>Native iOS style switches</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Bell size={20} color={LiquidGlassTheme.colors.accent.blue} />
            </View>
            <Text style={styles.settingLabel}>Notifications</Text>
            <Switch
              value={isNotificationsEnabled}
              onValueChange={(value) => {
                setIsNotificationsEnabled(value);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              trackColor={{
                false: 'rgba(255, 255, 255, 0.2)',
                true: LiquidGlassTheme.colors.accent.blue
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="rgba(255, 255, 255, 0.2)"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Moon size={20} color={LiquidGlassTheme.colors.accent.blue} />
            </View>
            <Text style={styles.settingLabel}>Dark Mode</Text>
            <Switch
              value={isDarkModeEnabled}
              onValueChange={(value) => {
                setIsDarkModeEnabled(value);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              trackColor={{
                false: 'rgba(255, 255, 255, 0.2)',
                true: LiquidGlassTheme.colors.accent.blue
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="rgba(255, 255, 255, 0.2)"
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Settings size={20} color={LiquidGlassTheme.colors.accent.blue} />
            </View>
            <Text style={styles.settingLabel}>Auto-Save</Text>
            <Switch
              value={isAutoSaveEnabled}
              onValueChange={(value) => {
                setIsAutoSaveEnabled(value);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              trackColor={{
                false: 'rgba(255, 255, 255, 0.2)',
                true: LiquidGlassTheme.colors.accent.blue
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="rgba(255, 255, 255, 0.2)"
            />
          </View>
        </View>

        {/* Date & Time Pickers Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Date & Time Pickers</Text>
          <Text style={styles.sectionSubtitle}>Native iOS date/time selection</Text>

          <Pressable
            style={styles.pickerButton}
            onPress={() => {
              setShowDatePicker(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Calendar size={20} color={LiquidGlassTheme.colors.accent.blue} />
            <View style={styles.pickerTextContainer}>
              <Text style={styles.pickerLabel}>Date</Text>
              <Text style={styles.pickerValue}>
                {selectedDate.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </Text>
            </View>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              textColor="#000000"
              themeVariant="light"
            />
          )}

          <Pressable
            style={styles.pickerButton}
            onPress={() => {
              setShowTimePicker(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Calendar size={20} color={LiquidGlassTheme.colors.accent.blue} />
            <View style={styles.pickerTextContainer}>
              <Text style={styles.pickerLabel}>Time</Text>
              <Text style={styles.pickerValue}>
                {selectedTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
            </View>
          </Pressable>

          {showTimePicker && (
            <DateTimePicker
              value={selectedTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
              textColor="#000000"
              themeVariant="light"
            />
          )}
        </View>

        {/* Bottom Sheet Demo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bottom Sheet Modal</Text>
          <Text style={styles.sectionSubtitle}>Native iOS style bottom sheet</Text>

          <Pressable style={styles.bottomSheetButton} onPress={openBottomSheet}>
            <Text style={styles.bottomSheetButtonText}>Open Bottom Sheet</Text>
          </Pressable>
        </View>
      </ScrollView>

      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        enablePanDownToClose={true}
        backdropComponent={renderBackdrop}
        backgroundStyle={{
          backgroundColor: '#1C1C1E',
        }}
        handleIndicatorStyle={{
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
        }}
      >
        <BottomSheetView style={styles.bottomSheetContent}>
          <Text style={styles.bottomSheetTitle}>Bottom Sheet Modal</Text>
          <Text style={styles.bottomSheetText}>
            This is a native iOS-style bottom sheet with multiple snap points.
          </Text>
          <Text style={styles.bottomSheetText}>
            • Snap to 25% (Peek)
          </Text>
          <Text style={styles.bottomSheetText}>
            • Snap to 50% (Half)
          </Text>
          <Text style={styles.bottomSheetText}>
            • Snap to 90% (Full)
          </Text>
          <Text style={styles.bottomSheetText}>
            Swipe down to close or drag to resize.
          </Text>

          <Pressable
            style={styles.closeButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              bottomSheetRef.current?.close();
            }}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: LiquidGlassTheme.spacing['2xl'],
    paddingTop: LiquidGlassTheme.spacing['3xl'],
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: LiquidGlassTheme.colors.text.primary,
    marginBottom: LiquidGlassTheme.spacing.sm,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: LiquidGlassTheme.colors.text.secondary,
    marginBottom: LiquidGlassTheme.spacing['2xl'],
  },
  contextCard: {
    backgroundColor: LiquidGlassTheme.colors.glass.light,
    borderRadius: LiquidGlassTheme.borderRadius['2xl'],
    borderWidth: 1,
    borderColor: LiquidGlassTheme.colors.border.subtle,
    padding: LiquidGlassTheme.spacing['2xl'],
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: LiquidGlassTheme.colors.text.primary,
    marginTop: LiquidGlassTheme.spacing.md,
  },
  cardSubtitle: {
    fontSize: 14,
    color: LiquidGlassTheme.colors.text.secondary,
    marginTop: LiquidGlassTheme.spacing.xs,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LiquidGlassTheme.colors.glass.light,
    borderRadius: LiquidGlassTheme.borderRadius.lg,
    borderWidth: 1,
    borderColor: LiquidGlassTheme.colors.border.subtle,
    padding: LiquidGlassTheme.spacing.lg,
    marginBottom: LiquidGlassTheme.spacing.md,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LiquidGlassTheme.spacing.md,
  },
  settingLabel: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    color: LiquidGlassTheme.colors.text.primary,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LiquidGlassTheme.colors.glass.light,
    borderRadius: LiquidGlassTheme.borderRadius.lg,
    borderWidth: 1,
    borderColor: LiquidGlassTheme.colors.border.subtle,
    padding: LiquidGlassTheme.spacing.lg,
    marginBottom: LiquidGlassTheme.spacing.md,
  },
  pickerTextContainer: {
    flex: 1,
    marginLeft: LiquidGlassTheme.spacing.md,
  },
  pickerLabel: {
    fontSize: 14,
    color: LiquidGlassTheme.colors.text.secondary,
    marginBottom: 2,
  },
  pickerValue: {
    fontSize: 17,
    fontWeight: '500',
    color: LiquidGlassTheme.colors.text.primary,
  },
  bottomSheetButton: {
    backgroundColor: LiquidGlassTheme.colors.accent.blue,
    borderRadius: LiquidGlassTheme.borderRadius.lg,
    padding: LiquidGlassTheme.spacing.lg,
    alignItems: 'center',
  },
  bottomSheetButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSheetContent: {
    flex: 1,
    padding: LiquidGlassTheme.spacing['2xl'],
  },
  bottomSheetTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: LiquidGlassTheme.spacing.lg,
  },
  bottomSheetText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: LiquidGlassTheme.spacing.md,
    lineHeight: 24,
  },
  closeButton: {
    backgroundColor: LiquidGlassTheme.colors.accent.blue,
    borderRadius: LiquidGlassTheme.borderRadius.lg,
    padding: LiquidGlassTheme.spacing.lg,
    alignItems: 'center',
    marginTop: LiquidGlassTheme.spacing['2xl'],
  },
  closeButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
