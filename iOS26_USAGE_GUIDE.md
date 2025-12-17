# iOS 26 Native Components - Usage Guide

This guide explains how to use the new iOS 26 native components in your Vibecode app.

## Accessing the Demo Screens

To see all the iOS 26 features in action:

1. **Open the app** and navigate to the **Profile** tab (bottom right)
2. You'll see a new section called "iOS 26 Demo" with two options:
   - **iOS 26 Features** - Shows context menus, switches, date pickers, and bottom sheets
   - **Large Header Title** - Demonstrates the native iOS large header with media library

## 1. Large Header Titles

**When to use**: For top-level navigation screens like lists, settings, or main content views.

**Implementation**:
```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

<Stack.Screen
  name="YourScreen"
  component={YourScreenComponent}
  options={{
    headerShown: true,
    headerLargeTitle: true,           // Enable large title
    headerTransparent: true,          // Transparent background
    headerBlurEffect: 'dark',         // Blur effect
    title: 'Your Title',
    headerLargeTitleStyle: {
      color: '#FFFFFF',
    },
    headerTintColor: '#007AFF',       // Back button color
  }}
/>
```

**In your screen component**:
```tsx
<ScrollView
  style={{ flex: 1 }}
  contentInsetAdjustmentBehavior="automatic"  // REQUIRED for proper content adjustment
>
  {/* Your content */}
</ScrollView>
```

## 2. Context Menu (Zeego)

**When to use**: For item-specific actions that don't warrant a separate button.

**Implementation**:
```tsx
import * as ContextMenu from 'zeego/context-menu';
import * as Haptics from 'expo-haptics';

<ContextMenu.Root>
  <ContextMenu.Trigger>
    <View>
      {/* Your tappable/long-pressable content */}
    </View>
  </ContextMenu.Trigger>

  <ContextMenu.Content>
    <ContextMenu.Item
      key="edit"
      onSelect={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // Handle edit action
      }}
    >
      <ContextMenu.ItemTitle>Edit</ContextMenu.ItemTitle>
      <ContextMenu.ItemIcon ios={{ name: 'pencil' }} />
    </ContextMenu.Item>

    <ContextMenu.Separator />

    <ContextMenu.Item
      key="delete"
      destructive  // Red text for destructive actions
      onSelect={() => {
        // Handle delete action
      }}
    >
      <ContextMenu.ItemTitle>Delete</ContextMenu.ItemTitle>
      <ContextMenu.ItemIcon ios={{ name: 'trash' }} />
    </ContextMenu.Item>
  </ContextMenu.Content>
</ContextMenu.Root>
```

**Available SF Symbols**: Use any SF Symbols icon name (e.g., 'pencil', 'trash', 'heart', 'square.and.arrow.up')

## 3. Bottom Sheet Modal

**When to use**: For overlays, forms, option pickers, or modal content that doesn't need a full screen.

**Setup**:
```tsx
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useRef, useMemo, useCallback } from 'react';

const bottomSheetRef = useRef<BottomSheet>(null);
const snapPoints = useMemo(() => ['25%', '50%', '90%'], []); // Define snap points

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
```

**Usage**:
```tsx
{/* Button to open bottom sheet */}
<Pressable onPress={() => bottomSheetRef.current?.expand()}>
  <Text>Open Bottom Sheet</Text>
</Pressable>

{/* Bottom Sheet Component */}
<BottomSheet
  ref={bottomSheetRef}
  index={-1}                          // Start closed (-1)
  snapPoints={snapPoints}
  enablePanDownToClose={true}         // iOS-style pan to close
  backdropComponent={renderBackdrop}
  backgroundStyle={{
    backgroundColor: '#1C1C1E',
  }}
  handleIndicatorStyle={{
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  }}
>
  <BottomSheetView style={{ flex: 1, padding: 24 }}>
    {/* Your content */}
  </BottomSheetView>
</BottomSheet>
```

**Methods**:
- `bottomSheetRef.current?.expand()` - Open to first snap point
- `bottomSheetRef.current?.snapToIndex(1)` - Open to specific snap point
- `bottomSheetRef.current?.close()` - Close the sheet

## 4. iOS-Style Switch

**When to use**: For binary settings or preferences.

**Implementation**:
```tsx
import { Switch } from 'react-native';
import * as Haptics from 'expo-haptics';

const [isEnabled, setIsEnabled] = useState(false);

<Switch
  value={isEnabled}
  onValueChange={(value) => {
    setIsEnabled(value);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }}
  trackColor={{
    false: 'rgba(255, 255, 255, 0.2)',     // Inactive color
    true: '#007AFF'                         // Active color (Apple Blue)
  }}
  thumbColor="#FFFFFF"
  ios_backgroundColor="rgba(255, 255, 255, 0.2)"
/>
```

## 5. Date & Time Pickers

**When to use**: For date/time selection in forms or settings.

**Implementation**:
```tsx
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

const [date, setDate] = useState(new Date());
const [showPicker, setShowPicker] = useState(false);

{/* Trigger button */}
<Pressable onPress={() => setShowPicker(true)}>
  <Text>{date.toLocaleDateString()}</Text>
</Pressable>

{/* Picker (iOS shows modal automatically) */}
{showPicker && (
  <DateTimePicker
    value={date}
    mode="date"  // or "time" or "datetime"
    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
    onChange={(event, selectedDate) => {
      setShowPicker(false);
      if (selectedDate) {
        setDate(selectedDate);
      }
    }}
    textColor="#000000"        // Text color (important for visibility)
    themeVariant="light"       // or "dark"
  />
)}
```

**Modes**:
- `"date"` - Date picker only
- `"time"` - Time picker only
- `"datetime"` - Combined date and time picker

## Best Practices

### SafeAreaView
- Only use `<SafeAreaView />` when built-in React Navigation headers are removed or replaced
- Headers automatically handle safe areas, so adding SafeAreaView causes bugs
- When using custom headers, wrap in SafeAreaView with specific edges

### Haptic Feedback
Always add haptic feedback for better UX:
```tsx
import * as Haptics from 'expo-haptics';

// Light impact for most interactions
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

// Medium impact for important actions
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

// Heavy impact for major actions
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

// Notifications
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
```

### Styling
Use the LiquidGlassTheme for consistency:
```tsx
import { LiquidGlassTheme } from '../theme/liquidGlass';

// Colors
LiquidGlassTheme.colors.accent.blue          // #007AFF
LiquidGlassTheme.colors.text.primary         // #FFFFFF
LiquidGlassTheme.colors.text.secondary       // rgba(255, 255, 255, 0.70)
LiquidGlassTheme.colors.glass.light          // rgba(255, 255, 255, 0.08)
LiquidGlassTheme.colors.border.subtle        // rgba(255, 255, 255, 0.08)

// Spacing
LiquidGlassTheme.spacing.xs                  // 4px
LiquidGlassTheme.spacing.sm                  // 8px
LiquidGlassTheme.spacing.md                  // 12px
LiquidGlassTheme.spacing.lg                  // 16px
LiquidGlassTheme.spacing['2xl']              // 24px

// Border Radius
LiquidGlassTheme.borderRadius.lg             // 16px
LiquidGlassTheme.borderRadius['2xl']         // 24px

// Typography
LiquidGlassTheme.typography.sizes.sm         // 14
LiquidGlassTheme.typography.sizes.md         // 16
LiquidGlassTheme.typography.sizes.lg         // 18
```

## Native Bottom Tabs (Future Enhancement)

The packages `react-native-bottom-tabs` and `@bottom-tabs/react-navigation` are installed and ready to use. To migrate from the current custom tab bar to native bottom tabs:

1. Import the native tab navigator:
```tsx
import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation';
```

2. Replace the current tab navigator
3. Configure with native iOS look and feel

This will provide better performance and native platform features like the native tab bar animation.

## Testing Your Implementation

1. Navigate to **Profile > iOS 26 Demo > iOS 26 Features** to see all components
2. Test on actual iOS device or simulator for best experience
3. Check for proper haptic feedback
4. Verify blur effects and transparency
5. Test large header scrolling behavior

## Resources

- [Zeego Documentation](https://zeego.dev/components/context-menu)
- [Bottom Sheet Documentation](https://gorhom.github.io/react-native-bottom-sheet/)
- [React Navigation Native Stack](https://reactnavigation.org/docs/native-stack-navigator/)
- [DateTimePicker Documentation](https://github.com/react-native-datetimepicker/datetimepicker)
- [SF Symbols Browser](https://developer.apple.com/sf-symbols/)
