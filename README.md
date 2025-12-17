# NVRFRGT - Video Project App

A beautiful liquid glass themed mobile app for creating and managing video projects with teleprompter functionality, featuring native iOS bottom tabs with translucent blur effects.

## Recent Changes

### Record Screen Improvements - WPM-Based Pace Control
- **Enhancement**: Updated Record screen pace controls to match TeleprompterScreen format with WPM (Words Per Minute)
- **Countdown Timer**:
  - Countdown (3, 2, 1) displays as full-screen overlay, not on the button
  - Large, centered numbers for clear visibility
  - Countdown appears before recording starts
- **Voice Recognition Highlighting**:
  - Current word highlighted in blue (#60A5FA) with subtle background
  - Past words shown in gray (#9CA3AF)
  - Smooth word progression synchronized with voice detection
  - Real-time audio metering for accurate voice detection
- **WPM-Based Pace Control**:
  - Speed now displayed as WPM (Words Per Minute) instead of multipliers
  - Range: 50-200 WPM (default: 100 WPM)
  - During recording: Red (-) and Green (+) buttons adjust speed by ±10 WPM
  - Matches TeleprompterScreen control format for consistency
  - Live WPM display above each button
- **Behavior**:
  - ✅ Countdown timer shows on screen overlay (lines 956-961)
  - ✅ Voice recognition highlights words as you speak (lines 814-820, 904-926)
  - ✅ Pace controls use WPM format (50-200 WPM)
  - ✅ ±10 WPM increments for fine control during recording
  - ✅ Consistent with TeleprompterScreen pace system
- **Files Modified**:
  - `src/screens/RecordScreen.tsx` - Updated speed to WPM format, adjusted controls (lines 61, 267-280, 1015-1022, 1097-1131)

### Simplified Splash Screen with Clean Fade Animation
- **Enhancement**: Simplified splash screen to show just the app icon and name with a clean fade animation
- **Simple Design**:
  - App icon displayed at 35% of screen width
  - App name "NVRFRGT" positioned below the icon
  - Clean, minimal layout on black background
- **Smooth Fade Animation**:
  - Both icon and name fade in together over 400ms
  - Smooth fade out over 300ms before transitioning to app
  - Total duration: 1.5 seconds
- **No Complex Animations**:
  - Removed pop, glow, and staggered effects
  - Simple, elegant fade feels native to iOS
  - Fast and performant
- **Files Modified**:
  - `src/screens/AnimatedSplashScreen.tsx` - Simplified to clean fade animation (entire file)

### Tab Bar & Script View Improvements
- **Enhancement**: Fixed tab bar icon visibility and script scrolling issues
- **Tab Bar Icon Fix**:
  - Fixed icons disappearing when selected on iOS 18 tab bar
  - Icons now use consistent strokeWidth (2) with fill when focused
  - Both Projects (LayoutGrid) and Profile (User) icons now visible when selected
- **Script View Scrolling Fix**:
  - Increased bottom padding from 200px to 250px to accommodate floating action bar
  - Added explicit scroll indicator for better visibility
  - Disabled TextInput scrolling to let ScrollView handle all scrolling
  - Users can now see and scroll through entire script text
- **Files Modified**:
  - `App.tsx` - Fixed tab bar icon rendering with consistent stroke and fill (line 303, 315)
  - `src/screens/ProjectDetailScreen.tsx` - Improved ScrollView configuration for full script visibility (line 291-295, 303)

### Auto-Navigation & Dynamic Script Titles (Latest)
- **Enhancement**: Fixed loading screen to auto-navigate at 100% and added AI-generated dynamic titles for scripts
- **Auto-Navigation Fix**:
  - Loading screen now waits for 100% animation to complete before navigating
  - Added 1.5 second total wait time (1000ms for animation + 500ms buffer)
  - Smooth transition from loading screen to script detail
  - User can see and appreciate the 100% completion
- **Dynamic Script Titles**:
  - **No more "AI Generated Script" for every script!**
  - Gemini now generates a short, catchy title (4-5 words) based on script content
  - Examples: "Barcelona's Epic Comeback", "iPhone 15 Review", "Quick Pasta Recipe"
  - Uses the user's input topic and first 500 characters of script for context
  - Fallback: If title generation fails, uses first 4 words of user input
  - Titles are cleaned (remove quotes, extra whitespace, max 50 chars)
- **How It Works**:
  1. Script is generated with Gemini
  2. Progress reaches 100% with animation
  3. Gemini generates unique title based on content
  4. Script is saved with dynamic title
  5. After 1.5 seconds, auto-navigates to script detail
- **Behavior Now**:
  - ✅ Loading screen completes to 100% with proper timing
  - ✅ Auto-navigates to script detail after completion
  - ✅ Each script gets a unique, descriptive title
  - ✅ Titles reflect the actual content of the script
  - ✅ No more generic "AI Generated Script" titles
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx` - Added `generateScriptTitle` function and improved navigation timing (line 79-126, 211-284)

### Clean Teleprompter Scripts - No Timestamps or Formatting
- **Enhancement**: Updated Gemini prompts to generate clean, teleprompter-ready scripts
- **What Changed**:
  - Scripts now contain ONLY spoken words - no timestamps like [0:00-0:03] or **[0:15-0:30]**
  - NO stage directions like "(Video opens with...)" or "**(Video opens...)**"
  - NO formatting markers like ** or * for bold/italic text
  - NO scene descriptions or technical notes
  - Just pure, natural spoken text that flows smoothly
- **Why This Matters**:
  - Scripts are now ready to read directly while recording
  - No need to manually clean up timestamps or formatting
  - Natural flow for teleprompter use
  - Professional, readable output
- **Prompts Updated**:
  - System prompt emphasizes "plain text only - just the words to speak"
  - User prompt adds "CRITICAL FORMAT RULES" section
  - Multiple explicit instructions to prevent timestamps and formatting
  - Clear examples of what NOT to include
- **Behavior Now**:
  - ✅ Scripts are clean, readable teleprompter text
  - ✅ No manual cleanup required
  - ✅ Natural conversational flow
  - ✅ Ready to read while recording yourself
  - ✅ Works perfectly with Google Search grounding for live data
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx` - Updated both system and user prompts for clean script output (line 227-250, 274-296)

### Major UI & API Improvements - Generate Button, Loading Animation, and Gemini Integration
- **Enhancement**: Complete redesign of AI Magic Writer button and loading screen, plus full Gemini API integration for all AI features
- **Generate Button Improvements**:
  - Increased border radius to 28px for more rounded, pill-like appearance
  - Beautiful orange gradient (from #FF8C00 to #FF6B00)
  - White text and icons for better contrast
  - Enhanced shadow with stronger elevation for premium feel
  - Smooth press animation with proper visual feedback
- **Loading Screen Complete Redesign**:
  - **Centered Layout**: App icon, percentage, and progress bar now centered vertically on screen
  - **Larger Icon**: Increased from 140px to 160px with enhanced shadow
  - **Animated Status Text**: Text fades in/out smoothly when changing (400ms fade animation)
  - **Icon Bounce**: Bounces (scales to 1.15x then springs back) at each progress milestone
  - **Orange Theme**: Progress bar and shadows use #FF6B00 to match app branding
  - **Clean Design**: Removed title and extra text for minimal, focused experience
- **Gemini API Integration**:
  - ✅ **Script Generation**: Uses `gemini-2.0-flash-exp` with Google Search grounding when "Live Data" is enabled
  - ✅ **Speech-to-Text**: Completely migrated from OpenAI to Gemini for audio transcription
  - Uses base64 audio encoding with multimodal Gemini API
  - Supports audio/m4a format with proper transcription prompts
- **Behavior Now**:
  - ✅ Generate button is more rounded and premium-looking
  - ✅ Loading screen centers all content for better visual hierarchy
  - ✅ Icon loads instantly and bounces smoothly at 0%, 30%, 70%, 90%, 100%
  - ✅ Status text animates with fade effect when changing
  - ✅ All AI features (script generation + transcription) use Google Gemini
  - ✅ Fast loading, beautiful animations, professional iOS feel
- **Files Modified**:
  - `src/components/AIWriterBottomSheet.tsx` - Increased button border radius to 28px (line 604)
  - `src/screens/AIScriptLoadingScreen.tsx` - Complete redesign with centered layout, text animation, and larger icon (line 24-28, 45-54, 322-412)
  - `src/api/transcribe-audio.ts` - Migrated from OpenAI to Gemini for speech-to-text (entire file)

### Fixed Navigation Error in AI Script Loading
- **Issue**: Navigation error after generating script - "The action 'RESET' with payload was not handled by any navigator"
- **Root Cause**: `AIScriptLoadingScreen` was trying to reset navigation to `ProjectsList` and `ProjectDetail`, but these screens are in `ProjectsStack` (nested inside `MainTabs`), not directly in `RootStack`
- **Solution**: Changed from `navigation.reset()` to proper nested navigation using `navigation.navigate("MainTabs", { screen: "Projects", params: { screen: "ProjectDetail", params: { projectId } } })`
- **Behavior Now**:
  - ✅ After script generation completes, properly navigates to ProjectDetail screen
  - ✅ Respects the navigation hierarchy (RootStack → MainTabs → ProjectsStack → ProjectDetail)
  - ✅ No more navigation errors in console
  - ✅ User can see their generated script immediately
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx` - Fixed navigation to use nested navigation instead of reset (line 101-109)

### Enhanced Generate Button & Loading Animation
- **Enhancement**: Improved AI Magic Writer Generate button styling and added animated app icon to loading screen
- **Generate Button Improvements**:
  - Beautiful orange gradient (from #FF8C00 to #FF6B00) instead of flat color
  - White text and icons for better contrast
  - Enhanced shadow with stronger elevation for depth
  - Smooth press animation with proper visual feedback
  - Professional iOS-style appearance
- **Loading Screen Animation**:
  - Replaced robot emoji with actual NVRFRGT app icon (ice cream character)
  - Added dynamic bounce animation tied to progress updates
  - Icon bounces (scales to 1.15x then springs back) every time progress increases
  - Orange shadow effect matching app branding
  - Smooth spring physics for natural feel
  - Icon animates at 0%, 30%, 70%, 90%, and 100% progress milestones
- **Behavior Now**:
  - ✅ Generate button looks premium with gradient and depth
  - ✅ Loading screen shows branded app icon with delightful bounce
  - ✅ Icon bounces in sync with progress percentage updates
  - ✅ Smooth spring animations with proper physics
  - ✅ Professional iOS feel throughout
- **Files Modified**:
  - `src/components/AIWriterBottomSheet.tsx` - Added LinearGradient to Generate button with enhanced styling (line 614-637)
  - `src/screens/AIScriptLoadingScreen.tsx` - Added app icon with bounce animation triggered by progress (line 27, 280-294, 375-402)

### Enhanced AI Magic Writer Modal Backdrop
- **Enhancement**: Improved modal backdrop to fully cover script screen header buttons
- **Issue**: Modal backdrop opacity was too low (50%), allowing back/undo/redo buttons to remain visually prominent behind the modal
- **Solution**: Increased backdrop opacity from 0.5 to 0.75 with explicit black background color
- **Impact**: Modal now provides a more focused experience with better visual separation from the underlying screen
- **Behavior Now**:
  - ✅ Back/undo/redo buttons are properly covered by darker backdrop
  - ✅ Modal content stands out more prominently
  - ✅ Better focus on the AI Magic Writer form
  - ✅ Professional iOS modal overlay behavior
- **Files Modified**:
  - `src/components/AIWriterBottomSheet.tsx` - Updated backdrop opacity and styling (line 87-102)

### Fixed Navigation Error: AI Script Loading
- **Issue**: Navigation error when generating scripts - "AIScriptLoading screen not found" error
- **Root Cause**: `AIScriptLoading` screen was only registered in `ProjectsStack` but `NewScriptScreen` is in `RootStack`
- **Impact**: After clicking "Generate Script" button, navigation failed with error
- **Solution**: Registered `AIScriptLoading` screen in `RootStack` Navigator
- **Behavior Now**:
  - ✅ Navigation from AI Magic Writer to loading screen works correctly
  - ✅ Script generation flow completes successfully
  - ✅ No navigation errors in console
- **Files Modified**:
  - `App.tsx` - Added AIScriptLoading screen to RootStack navigator (line 476-483)

### FULLY FIXED AI Magic Writer Modal Scrolling Issue
- **Issue**: Modal scrolling was completely broken - could only pan up/down but NOT scroll content. Generate button was inaccessible.
- **Impact**: Users were 100% blocked from generating scripts - critical functionality failure
- **Deep Root Causes Identified**:
  1. **Wrong Container Structure**: `BottomSheetView` wrapper prevented proper scrolling behavior
  2. **Snap Point Too High**: 95% went almost to top of screen, not respecting Dynamic Island/camera area
  3. **Gesture Conflict**: Pan-down-to-close gesture conflicted with scroll gesture
  4. **Insufficient Bottom Padding**: Content padding didn't account for scroll inertia
- **Comprehensive Solution Implemented**:
  1. **Removed BottomSheetView wrapper** - Header now sits directly under BottomSheet component
  2. **Fixed snap point to 85%** - Stops just below Dynamic Island/notch, perfect iOS feel
  3. **Added proper scroll configuration**:
     - `nestedScrollEnabled={true}` - Allows nested gesture handling
     - `enableDynamicSizing={false}` - Prevents height recalculation issues
     - `animateOnMount={true}` - Smooth appearance animation
  4. **Optimized bottom padding**: `Math.max(insets.bottom + 32, 80)` - Comfortable scrolling room
  5. **Header outside scroll view** - Fixed header, scrollable content below
- **Behavior Now**:
  - ✅ **Scrolling works perfectly** - Smooth vertical scroll through all content
  - ✅ **Generate button fully accessible** - Easy to reach via scroll
  - ✅ **Respects Dynamic Island** - Stops at 85% height, below camera/notch area
  - ✅ **Pan-to-close still works** - Pull down on header to dismiss
  - ✅ **Proper iOS feel** - Follows @gorhom/bottom-sheet best practices
  - ✅ **Keyboard handling** - Form inputs work smoothly
- **Benefits**:
  - **CRITICAL FIX**: Users can now generate scripts! 🎉
  - Professional native iOS bottom sheet behavior
  - Perfect height - doesn't cover Dynamic Island/camera
  - Smooth scrolling with proper gesture recognition
  - All form controls accessible and functional
- **Technical Details**:
  - Used `BottomSheetScrollView` directly under `BottomSheet`
  - Header positioned outside scroll container (fixed position)
  - Snap point at 85% provides optimal usable space
  - Bottom padding accounts for safe area + scroll comfort zone
- **Files Modified**:
  - `src/components/AIWriterBottomSheet.tsx` - Complete restructure: removed BottomSheetView wrapper, fixed snap point to 85%, optimized scroll configuration

### Updated Splash Screen with Apple-Style Font
- **Enhancement**: Redesigned splash screen with cleaner Apple aesthetic and faster loading
- **What Changed**:
  1. **Font**: Replaced Black Ops One with Inter ExtraBold - matches Apple's design language
  2. **Loading Speed**: Icon now appears instantly - removed font loading delay
  3. **Animation Timing**: Reduced from 2s to 1.8s for snappier experience
  4. **Icon Size**: Reduced from 40% to 35% width for better proportions
  5. **Animation Tuning**: Tighter, more responsive spring animations
- **Design Details**:
  - Icon starts at 90% scale (closer to final size) for smoother feel
  - Text animation starts at 150ms instead of 200ms
  - Inter ExtraBold font at 36pt with 2px letter spacing
  - Clean, modern typography that matches iOS system fonts
  - Animations run immediately without waiting for fonts
- **Benefits**:
  - Instant icon visibility with no loading delay
  - Professional Apple-style aesthetic
  - Faster overall splash experience (1.8s vs 2s)
  - Smoother, more polished animations
  - Better matches iOS design principles
- **Files Modified**:
  - `src/screens/AnimatedSplashScreen.tsx` - Updated font to Inter, removed loading delay, optimized animations
  - `package.json` - Replaced @expo-google-fonts/black-ops-one with @expo-google-fonts/inter

### Fixed Search Bar Placeholder Visibility
- **Issue**: Search bar placeholder text "Search" was barely visible before clicking to type
- **Root Cause**: Placeholder color used `textSecondary` with 60% opacity, making it too faint to read
- **Solution**: Created dedicated `placeholderColor` variable with 50% opacity for better visibility
- **Behavior Now**:
  - Placeholder text is clearly visible when search bar opens
  - Better contrast in both dark and light modes
  - Maintains consistent design language
- **Benefits**:
  - Users can immediately see the search prompt
  - Better UX and accessibility
  - No confusion about what the input field is for
- **Files Modified**:
  - `src/components/CustomTabBar.tsx` - Updated placeholder text color for better visibility

### App Rebranding to "NVRFRGT" with Minimalistic Splash Screen
- **Enhancement**: Complete app rebranding with clean, smooth splash screen
- **What Changed**:
  1. **App Name**: Changed from "LyricCue" to "NVRFRGT"
  2. **Icon**: Updated to use custom ice cream character with headphones icon (icon-1763075455155.png)
  3. **Bundle IDs**:
     - iOS: com.nvrfrgt.app
     - Android: com.nvrfrgt.app
  4. **Minimalistic Splash Screen**:
     - Icon appears instantly (no delay) at 85% scale
     - Smooth spring animation scales icon to 100%
     - App name "NVRFRGT" fades in below with slide-up animation
     - Epic Black Ops One font for bold, memorable branding
     - Pure black background for clean, minimalist aesthetic
     - 2 second duration with smooth fade-out exit
     - 60fps performance using react-native-reanimated
- **Design Details**:
  - Icon starts at 85% opacity 1, smoothly springs to 100%
  - Text slides up 20px while fading in, slight delay after icon
  - Black Ops One font gives military/tactical epic vibe
  - Wide letter spacing (4px) for commanding presence
  - No gradients, glows, or busy effects - pure minimalism
  - Coordinated timing for professional, polished feel
- **Benefits**:
  - Instant icon visibility - no loading delay
  - Clean, professional minimalist design
  - Memorable brand with epic typography
  - Smooth animations that don't feel overdone
  - Fast 2-second experience respects user's time
- **Files Modified**:
  - `app.json` - Updated app name, slug, scheme, bundle IDs, and icon references
  - `src/screens/AnimatedSplashScreen.tsx` - Minimalistic animated splash screen with Black Ops One font
  - `App.tsx` - Integrated animated splash screen into app initialization flow
  - `package.json` - Added @expo-google-fonts/black-ops-one
  - `README.md` - Updated app name and documentation

### Redesigned Teleprompter Control Layout (Latest)
- **Issue**: Control sliders overlapped teleprompter text, positioned too high on screen. Text container didn't take full width
- **Root Cause**:
  1. Text container defaulted to 80% width instead of full width
  2. Control sliders positioned at fixed bottom + 200px, overlaying content
  3. Removed semi-transparent background made it hard to read without focus
- **Solution Implemented**:
  1. Changed default text container width to 100% (full screen)
  2. Removed background color - text now floats cleanly over camera
  3. Repositioned control sliders to bottom + 160px (just above control bar)
  4. Added 180px bottom padding to prevent text overlap with sliders
  5. Made "Reset" button functional - now resets values to defaults
  6. Hide resize handle when text is at full width
  7. Better padding and spacing throughout
- **Behavior Now**:
  - Teleprompter text takes full screen width by default
  - Clean, uncluttered display with transparent background
  - Control sliders sit just above the bottom control bar
  - Text never overlaps with controls
  - Resize handle only shows when text is smaller than full width
  - Reset button intelligently cycles through preset values or resets to default
- **Benefits**:
  - Maximum screen real estate for reading teleprompter
  - Professional, clean appearance
  - All controls perfectly positioned and accessible
  - Better visual hierarchy and user experience
- **Files Modified**:
  - `src/screens/TeleprompterScreen.tsx` - Redesigned text container layout, control positioning, and reset button functionality

### Fixed Bottom Navigation Bar Visibility During Recording
- **Issue**: Bottom navigation bar (Projects/Profile tabs) was visible during recording on iOS 26+ devices
- **Root Cause**: The native bottom tab navigator didn't have a way to hide the tab bar. The hiding logic only worked for iOS 18 standard tabs
- **Solution**:
  1. Added `tabBar` prop to NativeTab.Navigator
  2. When `hideTabBar` is true, passes `() => null` to render nothing
  3. Tab bar now properly hides on both iOS 18 and iOS 26+ devices
- **Behavior Now**:
  - Tab bar is hidden during recording (TeleprompterScreen)
  - Tab bar is hidden on full-screen editing screens (VideoEditor, ProjectDetail, etc.)
  - Tab bar reappears when returning to main screens (Projects, Profile)
  - Works consistently across iOS 18 and iOS 26+
- **Benefits**:
  - Clean, distraction-free recording interface
  - Full screen for teleprompter text
  - More space for video recording and playback
- **Files Modified**:
  - `App.tsx` - Added tabBar prop to NativeTab.Navigator for hiding on recording screens

### Fixed Missing Video Thumbnails in Takes Screen
- **Issue**: Video thumbnails weren't displaying in the Takes screen - showed placeholder icons instead
- **Root Cause**: Thumbnail generation was failing silently during video recording/import
- **Solution Implemented**:
  1. Added `updateRecordingThumbnail()` method to library store for post-generation updates
  2. Enhanced thumbnail generation with detailed logging to identify failures
  3. Implemented async retry mechanism: if initial thumbnail generation fails, tries again after 500ms
  4. Applied fix to both TeleprompterScreen (recorded videos) and ImportVideoScreen (imported videos)
- **Behavior Now**:
  - Thumbnails generate immediately after recording when possible
  - If immediate generation fails (file not ready), tries again asynchronously after short delay
  - Detailed console logging shows exactly what's happening during thumbnail generation
  - Video placeholder only shows if thumbnail generation fails completely
- **Benefits**:
  - Users can see their videos at a glance in the Takes screen
  - Better visual organization of recorded takes
  - More reliable thumbnail generation with fallback mechanism
- **Files Modified**:
  - `src/state/library.ts` - Added updateRecordingThumbnail() method
  - `src/screens/TeleprompterScreen.tsx` - Enhanced thumbnail generation with async retry
  - `src/screens/ImportVideoScreen.tsx` - Enhanced thumbnail generation with async retry

### Fixed Notification Bell Badge Count
- **Issue**: Notification bell showed 3 notifications, but the Current tab displayed none
- **Root Cause**: Badge counted ALL unread notifications, while Current tab only shows unread notifications less than 24 hours old
- **Solution**: Updated `getUnreadCount()` to only count notifications that appear in the Current tab (unread AND less than 24 hours old)
- **Behavior Now**:
  - Badge count matches exactly what appears in the Current tab
  - When notifications are deleted from Current tab, badge count updates immediately
  - Older unread notifications (24+ hours) move to Past tab and don't affect badge count
- **Benefits**:
  - Badge accurately reflects what users see in the Current notifications
  - No confusion between badge count and visible notifications
  - Better notification management experience
- **Files Modified**:
  - `src/state/notifications.ts` - Updated getUnreadCount() to filter by time threshold

### Projects View Selection Feature - Enhanced Header
- **Enhancement**: Updated Projects view header to show selection count during selection mode
- **What Changed**:
  - Header title now displays "{count} Selected" instead of generic "Select Items"
  - Shows combined count of selected projects and folders
  - Matches the polished behavior already present in Folder View
- **Existing Selection Features** (already working):
  - "Select Multiple" option in context menus for projects and folders
  - Visual checkboxes appear on items during selection mode
  - "Select All / Deselect All" button in header
  - Bottom action bar with Share, Move to Folder, and Delete options
  - Smooth entry/exit animations
- **Benefits**:
  - Users can see exactly how many items are selected at a glance
  - Consistent UX between Projects view and Folder view
  - Professional, iOS-style selection interface
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Updated header title to display selection count

### New First Onboarding Screen with Animated Teleprompter Demo
- **Feature**: Created a stunning new first onboarding screen showcasing the teleprompter in action
- **Design Elements**:
  - Phone mockup displaying a realistic teleprompter interface
  - Animated scrolling text showing how the teleprompter works
  - Status bar and camera controls for authentic mobile look
  - Language selector (EN) in top-right corner
  - Headline: "Never forget a line while recording your video"
- **Layout**:
  - Clean, modern design matching industry-standard onboarding flows
  - Large "Get Started" button with iOS blue color (#007AFF)
  - "Already have an account? Sign In" link at bottom
  - Smooth fade-in animation when screen appears
- **Technical Implementation**:
  - Continuous loop animation for teleprompter text scrolling (8-second cycle)
  - Phone mockup with proper bezels and shadows
  - Responsive sizing using screen dimensions
  - Total onboarding flow increased from 5 to 6 steps
- **Benefits**:
  - Immediately shows users what the app does
  - Professional, polished first impression
  - Clear value proposition front and center
- **Files Modified**:
  - `src/screens/OnboardingScreen.tsx` - Added new Step 0 with animated teleprompter demo

### Native iOS 26 Liquid Glass Bottom Tabs with iOS 18 Fallback
- **Feature**: Implemented native iOS 26 bottom tabs with automatic fallback for iOS 18
- **iOS 26 Benefits**:
  - Native liquid glass effect with system blur
  - True iOS 26 design language and animations
  - Better performance with native rendering
  - SF Symbols for tab icons (square.grid.2x2 for Projects, person.circle for Profile)
- **iOS 18 Compatibility**:
  - Automatically falls back to React Navigation bottom tabs on iOS 18
  - Same blur effect and visual style maintained
  - Lucide icons used instead of SF Symbols
- **Implementation**:
  - Platform version detection checks if iOS version >= 26
  - Conditional rendering of `NativeTab.Navigator` vs `StandardTab.Navigator`
  - Both navigators configured with identical navigation structure
  - Tab bar hiding logic works across both implementations
- **Benefits**:
  - Users on iOS 26 get the best native experience
  - Users on iOS 18 still get a beautiful, functional tab bar
  - No breaking changes - all features work on both platforms
- **Files Modified**:
  - `App.tsx` - Added platform version detection and conditional tab navigator rendering

### AI Magic Writer Modal - Improved Scrolling and Tab Bar Handling
- **Issue**: Could not scroll down to see the bottom of the form and Generate button, bottom tab bar was visible when modal opened
- **Solution**:
  - Increased bottom padding in scrollable content from 140px to 180px to ensure Generate button is always visible
  - Changed modal snap point from 95% to 90% for better positioning
  - Added automatic tab bar hiding when AI Writer modal is open in both ProjectDetailScreen and NewScriptScreen
  - Added prominent header title "AI Magic Writer" with better visual separation
  - Enhanced Generate button with press animation and better shadow effects
  - Improved button styling with "Generate Script" text
- **Benefits**:
  - All form fields (Source Language, Live Data, Duration, Format, Tone) are now fully scrollable
  - Generate button is always accessible and visible
  - Clean, distraction-free modal experience without bottom tab bar
  - Better visual hierarchy with header and separated button area
  - Smooth press feedback on Generate button
- **Files Modified**:
  - `src/components/AIWriterBottomSheet.tsx` - Fixed scrolling padding, improved header and button styling
  - `src/screens/ProjectDetailScreen.tsx` - Added tab bar hiding when AI Writer modal is open
  - `src/screens/NewScriptScreen.tsx` - Added tab bar hiding when AI Writer modal is open

### Fixed Selection Mode to Show Projects/Folders
- **Issue**: Long-press "Select" triggered iOS's native selection overlay that blocked the entire view
- **Root Cause**: Menu items named "Select" with `checkmark.circle` icon trigger iOS's built-in selection mode
- **Solution**: Renamed menu item to "Select Multiple" with different icon (`square.grid.2x2`)
- **Behavior Now**:
  - Long press project/folder → Tap "Select Multiple" → Enters custom selection mode
  - Projects and folders remain visible in their current view (list or grid)
  - Tap projects/folders to select/deselect them
  - Action bar appears at bottom with Share, Move to Folder, and Delete options
  - Works in both ProjectsScreen and FolderViewScreen
- **Benefits**:
  - Can see all items while selecting
  - Works in both grid and list view modes
  - Consistent selection experience
  - No full-screen overlay blocking the view
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Changed "Select" to "Select Multiple" in all context menus
  - `src/screens/FolderViewScreen.tsx` - Changed "Select" to "Select Multiple" in context menu

### Drag and Drop Support for Grid View
- **Feature**: Drag and drop to folders now works in grid view mode
- **Implementation**: Added drag handle (grip icon) to grid view project cards in the top-left corner
- **Visual**: Semi-transparent background with grip icon, appears when not in selection mode
- **Behavior**:
  - Long press or drag the grip icon to start dragging
  - Drag project cards over folders to move them
  - Folders scale up when hovered during drag
  - Works identically in both list and grid view modes
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Added drag handle to grid view cards with panResponders
- **UX**: Consistent drag and drop experience across all view modes

### Unified AI Magic Writer Screen with Live Data
- **Unified Experience**: All "AI Magic Writer" and "AI Writer" buttons now use the same consistent interface with Live Data feature
- **Live Data Feature**: All AI script generation now includes the Live Data toggle for real-time information via Google Search grounding
- **All Entry Points Fixed**:
  - Projects screen → Plus button → AI Magic Writer → Opens NewScriptScreen with AI Writer bottom sheet ✓
  - Create tab → AI Magic Writer → Opens NewScriptScreen with AI Writer bottom sheet ✓
  - Script screens → AI Writer button → Opens AI Writer bottom sheet ✓
  - All paths now use `AIWriterBottomSheet` component for consistency
- **What Changed**:
  - Removed separate `AIVoiceInputScreen` that lacked Live Data feature
  - Updated `CreateScreen` to navigate to `NewScript` with `openAIWriter: true` param
  - Updated `ProjectsScreen` plus button dropdown to navigate to `NewScript` with `openAIWriter: true` param
  - Added auto-open logic in `NewScriptScreen` to show AI Writer when navigated from Create tab or plus button
- **Benefits**:
  - Consistent user experience across all entry points
  - Live Data feature (Google Search grounding) available everywhere
  - Single, well-tested component for all AI script generation
  - Better scrolling and accessibility with BottomSheetScrollView
- **Files Modified**:
  - `src/screens/CreateScreen.tsx` - Updated navigation to use NewScript screen
  - `src/screens/ProjectsScreen.tsx` - Updated plus button to use NewScript screen with AI Writer
  - `src/screens/NewScriptScreen.tsx` - Added auto-open logic for AI Writer bottom sheet
  - `src/components/AIWriterBottomSheet.tsx` - Fixed scrolling with BottomSheetScrollView and safe area insets

### Live Data with Google Search Grounding for AI Script Generation
- **Feature**: AI Magic Writer now uses Gemini 2.0 Flash with Google Search grounding for live, real-time data
- **Powered by**: Google Gemini 2.0 Flash with native Google Search integration
- **Use Cases**:
  - Sports scores and game results (NBA, NFL, MLS, soccer, basketball, etc.)
  - Latest news and current events (West Africa, tech news, breaking news, etc.)
  - Stock prices and market data
  - Weather information
  - Any topic requiring up-to-date, real-time information
- **How It Works**:
  - Toggle "Live Data" switch in the AI Magic Writer bottom sheet
  - When enabled, Gemini uses Google Search to find the latest information
  - AI automatically searches for recent news, scores, events, and statistics
  - Generated scripts include specific facts, names, dates, and details from search results
- **Advantages over custom web search**:
  - Direct access to Google's search index
  - More reliable and comprehensive results
  - Better understanding of context and relevance
  - Automatic fact verification
- **UI**: Beautiful toggle with globe icon, shows green "connected" indicator when enabled
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx` - Integrated Gemini with Google Search grounding
  - `src/components/AIWriterBottomSheet.tsx` - Updated UI text to reflect Google Search
- **Technical**: Uses Gemini 2.0 Flash with `tools: [{ googleSearch: {} }]` parameter

### iOS 18 Bottom Tab Navigation Compatibility Fix
- **Issue**: Tab bar navigation not responding to taps on iOS 18 devices
- **Root Cause**: The `@bottom-tabs/react-navigation` (native iOS 26 bottom tabs) library has compatibility issues with iOS 18
- **Solution**: Switched to standard `@react-navigation/bottom-tabs` which has full backward compatibility
  - Replaced `createNativeBottomTabNavigator` with `createBottomTabNavigator`
  - Updated tab icons to use Lucide icons (`LayoutGrid`, `User`) instead of SF Symbols
  - Added blur background effect using `expo-blur` for translucent tab bar appearance
  - Moved all tab configuration to `screenOptions` prop
- **Files Modified**:
  - `App.tsx` - Replaced native bottom tabs with standard React Navigation bottom tabs
- **Compatibility**: Now works on all iOS versions (iOS 13+)
- **Visual**: Maintains the beautiful translucent blur effect on the tab bar

### Fixed Video Export Error with Permanent Storage (Latest)
- **Root Cause**: Videos were being saved to temporary cache directories that iOS can clean up, causing "File isn't readable" errors when exporting
- **Solution**: All recorded videos are now copied to permanent storage (`FileSystem.documentDirectory/videos/`) immediately after recording
- **Improved Export Logic**: VideoEditorScreen now checks if files exist and are readable before attempting export
- **Cache Handling**: Videos in cache directories are automatically copied to temporary document directory before export
- **Better Error Messages**: More specific error messages help users understand what went wrong
- **Automatic Cleanup**: Temporary export files are cleaned up after successful export
- **Detailed Logging**: Added console logs throughout video recording and export process for debugging
- **Files Modified**:
  - `src/screens/RecordScreen.tsx` - Videos now copied to permanent storage after recording
  - `src/screens/TeleprompterScreen.tsx` - Videos now copied to permanent storage after recording
  - `src/screens/ImportVideoScreen.tsx` - Imported videos stored in videos/ subdirectory
  - `src/screens/VideoEditorScreen.tsx` - Enhanced export with file existence checks and cache handling
- **Technical Details**:
  - Videos stored in: `${FileSystem.documentDirectory}videos/`
  - Format: `recording_${timestamp}.mov` for recorded videos
  - Format: `imported_video_${timestamp}.mp4` for imported videos
  - Export process: Cache videos → Copy to docs → Export to MediaLibrary → Cleanup

### Video Export Feature with High Quality
- **Export Button**: Changed the "Share" button to "Export" in the Video Editor screen
- **High-Quality Export**: Videos are exported to the user's photo library in the highest quality available
- **MediaLibrary Integration**: Uses Expo MediaLibrary API to save videos permanently
- **Permission Handling**: Automatically requests and handles photo library permissions
- **Loading States**: Shows "Exporting..." with activity indicator during export process
- **Download Icon**: Added Download icon from Lucide icons next to "Export" text
- **Error Handling**: Comprehensive error handling with user-friendly error messages
- **Success Feedback**: Haptic feedback and success alert when export completes
- **Files Modified**:
  - `src/screens/VideoEditorScreen.tsx` - Updated export functionality with MediaLibrary API
- **Usage**: Tap "Export" button at bottom of Video Editor screen to save video to photo library

### Clean Selection Mode for Folders & Home Screen
- **Beautiful Selection UI**: Rebuilt selection mode with minimal, clean design that preserves the normal UI
- **Folder View Selection**:
  - **Enter Mode**: Long press project → "Select" in context menu
  - **Small Checkbox Overlay**: Blue checkmark appears on top-right of thumbnail (only when selected)
  - **Auto-Select**: Project that triggered selection mode is automatically selected
  - **Tap to Toggle**: Tap any project to select/deselect it
  - **Clean Header**: Shows "{count} Selected" in center, "Select All"/"Deselect All" button on right
  - **Back to Exit**: Tap back button to exit selection mode
  - **Move to Home**: Blue floating button at bottom with count (e.g., "Move to Home (3)")
  - **Confirmation**: Alerts before moving projects
  - **Normal UI Preserved**: Cards look exactly the same, just with small checkbox overlays when in selection mode
- **Home Screen Selection** (Already implemented):
  - Same selection features work on home screen
  - Can select projects and folders
  - Move selected items to folders in bulk
  - Delete selected items in bulk
- **Design Philosophy**:
  - Keep the same beautiful UI
  - Add minimal visual indicators (small checkbox overlay on thumbnail)
  - No border changes, no layout shifts
  - Smooth, native iOS feel
- **Files Modified**:
  - `src/screens/FolderViewScreen.tsx` - Rebuilt selection UI with overlay checkboxes
  - `src/screens/ProjectsScreen.tsx` - Already has selection mode
- **Usage**: Long press → Select → Tap projects → Action button at bottom

### Real-Time Activity Notifications System
- **Smart Notification System**: Fully integrated notifications that track all user activities in the app
- **Notification Types**:
  - **Project Updates**: New project created, project moved to folder, new take recorded
  - **AI Generation**: AI video generation complete
  - **Video Complete**: Video export finished
  - **System**: Storage optimization, updates, etc.
  - **Collaboration**: Team invites, shared projects (future)
- **Automatic Tracking**:
  - Notifications automatically created when projects are created
  - Notifications sent when projects are moved to/from folders
  - Notifications triggered when new takes are recorded
  - AI video generation completion notifications
  - All actions tracked without manual intervention
- **Notification Features**:
  - **Current Tab**: Shows unread notifications from last 24 hours
  - **Past Tab**: Shows read notifications and older than 24 hours
  - **Mark as Read**: Tap notification to mark as read
  - **Mark All as Read**: Button to mark all notifications as read
  - **Swipe to Delete**: Swipe left to delete individual notifications
  - **Clear All**: Clear all past notifications at once
  - **Badge Count**: Red badge on bell icon shows unread count
- **Store Integration**:
  - Notifications automatically triggered from folder store (src/state/folders.ts:addScriptToFolder, moveScriptToFolder)
  - Notifications automatically triggered from library store (src/state/library.ts:upsertScript, addRecording)
  - Notifications already integrated with video generation (src/state/videoGeneration.ts)
  - Persisted to AsyncStorage for offline access
- **Visual Design**:
  - Beautiful notification cards with blur effects and shadows
  - Different icons for each notification type
  - Timestamp showing "Just now", "5m ago", "2h ago", etc.
  - Smooth animations for mark as read, delete actions
  - Empty state with bell icon when no notifications
- **Files Modified**:
  - `src/state/notifications.ts` - Core notification store with types and actions
  - `src/state/folders.ts` - Added notification triggers for folder operations
  - `src/state/library.ts` - Added notification triggers for project/recording creation
  - `src/screens/NotificationsScreen.tsx` - Notification display UI
  - `src/screens/ProjectsScreen.tsx` - Bell icon with badge in header
- **Usage**: All notifications are automatically created. Users can view them by tapping the bell icon in Projects screen header

### Modern Sign In / Sign Up Screen
- **Beautiful Authentication UI**: Complete sign-in/sign-up screen with modern glass-morphism design
- **Dual Mode Authentication**:
  - **Sign In Mode**: For existing users with email and password
  - **Sign Up Mode**: For new users with email, password, and confirm password fields
  - Smooth transition between modes with "or" divider
- **Input Fields with Icons**:
  - **Email Field**: Mail icon with email validation
  - **Password Fields**: Lock icons with show/hide password toggle
  - **Password Confirmation**: Only shown in sign-up mode
  - Real-time error clearing on input changes
- **Validation**:
  - Email format validation
  - Password minimum 6 characters requirement
  - Password matching validation for sign-up
  - User-friendly error messages displayed
- **Visual Design**:
  - Dark liquid glass theme with subtle animations
  - Large heading with descriptive subtitle
  - Glowing accent decoration
  - Full-width action button with loading state
  - Proper keyboard handling and safe area support
- **UX Features**:
  - Loading indicator during authentication
  - Disabled states during processing
  - Error message display with red accent
  - Smooth transitions between modes
  - Responsive layout that adapts to keyboard
- **Files Created**:
  - `src/screens/AuthScreen.tsx` - Complete authentication screen component
- **Files Modified**:
  - `App.tsx` - Registered Auth screen in navigation stack
- **Usage**: `navigation.navigate('Auth', { onAuthSuccess: (email) => {} })`

### Professional Camera System with Vision Camera
- **Complete Camera Rebuild**: RecordScreen now uses react-native-vision-camera for professional video recording
- **Advanced Camera Controls**:
  - **Pinch to Zoom**: Natural pinch gesture to zoom in/out (1x to device max zoom)
  - **Tap to Focus**: Tap anywhere on screen to focus camera at that point
  - **Exposure Control**: Slider to adjust exposure compensation (-2 to +2)
  - **Flash Control**: Toggle flash on/off for photos and videos (yellow Zap icon when on)
  - **Torch Control**: Toggle torch/flashlight on/off (yellow Sun icon when on)
  - **Camera Flip**: Switch between front and back cameras with rotation icon
  - **Zoom Indicator**: Shows current zoom level (e.g., "2.5x") when zoomed
- **Professional Recording Features**:
  - **Pause/Resume**: Orange pause button appears during recording, press to pause/resume
  - **Recording Indicator**: Red "REC" badge with pulsing dot in top-left during recording
  - **3-2-1 Countdown**: Full-screen countdown before recording starts
  - **Smooth Animations**: All camera controls use Reanimated for 60fps performance
  - **Haptic Feedback**: Tactile feedback on all interactions
- **Integrated Teleprompter**:
  - Teleprompter text overlays camera view (only when script exists)
  - Word-by-word highlighting synced with speech detection
  - Adjustable font size, speed, start point controls
  - Edit script button when not recording
  - Speed controls (±WPM) visible during recording
- **Permission Handling**:
  - Clean permission screens for camera and microphone
  - Graceful error handling for missing camera device
  - Proper cleanup on unmount
- **Modern UI Design**:
  - Clean, minimalist interface with glass-morphism effects
  - All controls use white with proper contrast on camera background
  - Smooth transitions and animations throughout
  - Professional recording interface matching iOS camera app aesthetics
- **Technical Implementation**:
  - Uses `useCameraDevice`, `useCameraPermission`, `useMicrophonePermission` hooks
  - Gesture handling with react-native-gesture-handler (Pinch, Tap)
  - Animated props for smooth zoom and exposure changes
  - Proper TypeScript typing throughout
- **Files Modified**:
  - `src/screens/RecordScreen.tsx` - Complete rewrite with vision-camera integration
- **Result**: Professional-grade camera system with native controls and integrated teleprompter

### Professional Video Editor with Working Trim Controls (Latest)
- **Complete Video Editor Redesign**: Beautiful, modern video editor with fully functional trim controls
- **Working Trim Functionality**:
  - **Draggable Trim Handles**: Two blue handles on timeline for trim start and trim end
  - **Visual Timeline**: Dark timeline with visual feedback showing trimmed vs active regions
  - **Real-time Preview**: Video automatically seeks when dragging trim handles
  - **Smooth Animations**: Animated handle movement with haptic feedback
  - **Smart Playback**: Video plays only within trimmed range, auto-loops at trim end
  - **Time Display**: Shows trim start time, current time, and trim end time
  - **Duration Counter**: Shows total duration of trimmed segment
  - **Progress Indicator**: White line shows current playback position on timeline
- **Enhanced Playback Controls**:
  - **Large Play/Pause Button**: 80x80 white circular button with shadow
  - **Skip Backward/Forward**: 10-second skip buttons with icon and label
  - **Smart Seeking**: Seeking respects trim boundaries
  - **Auto-pause**: Automatically pauses at trim end and resets to trim start
- **Tool Selection**:
  - **Trim**: Scissors icon - enables trim mode with "Apply Trim" button
  - **Audio**: Volume icon - for audio adjustments
  - **Captions**: Type icon - for adding captions
  - **Crop**: Crop icon - for video cropping
  - Tools highlight in blue when active with glow effect
- **Clean Modern Design**:
  - Dark theme (neutral-950 background)
  - Blue accent color (#3B82F6) for active elements
  - Orange Share button at bottom
  - Proper spacing and modern rounded corners
  - Shadow effects on interactive elements
- **Header**:
  - Back button (left)
  - "Edit Video" title (center)
  - Delete button with confirmation alert (right)
- **Files Modified**:
  - `src/screens/VideoEditorScreen.tsx` - Complete rewrite with working trim functionality

### Premium Dark Gradient Paywall Design
- **Stunning Modern Paywall**: Completely redesigned paywall inspired by premium app designs with dark gradient background
- **Visual Design**:
  - **Dark Gradient Background**: Beautiful blend of deep blues and purples (#1a1a2e → #16213e → #0f3460)
  - **Glowing App Icon**: Video icon with blue glow effect and shadow (120x120, rounded corners)
  - **Clean Typography**:
    - Large title: "Upgrade to LyricCue Pro" (32pt, bold, white)
    - Subtitle: "Max out LyricCue's capabilities" (16pt, 60% opacity)
  - **Feature List** (Simple, icon-left layout):
    1. **Unlimited Videos** (Yellow/Sparkles icon) - Record unlimited teleprompter videos
    2. **AI Script Generator** (Red/Wand icon) - AI-powered voice input scripts
    3. **Premium AI Avatars** (Blue/Zap icon) - 50+ professional AI avatars
  - **Full-Width Pricing Cards** (Latest):
    - **Yearly Plan**: Full-width card with checkmark (left), "Yearly" + "$49.99/year" (middle), "Save 30%" badge + "$4.17/mo" (right)
    - **Monthly Plan**: Full-width card with checkmark (left), "Monthly" (middle), "$5.99/mo" (right)
    - Cards stack vertically with proper spacing
    - Selected card has blue border (#007AFF) and filled checkmark
    - Unselected cards have empty circle indicator
    - Clean horizontal layout with all info visible at a glance
  - **Large Continue Button**: Blue (#007AFF) with white border, full-width
  - **Fine Print**: "Single payment of $49.99 for 12-months" (shown when yearly selected)
  - **Restore Purchases Link**: Subtle gray text at bottom
- **Technical Features**:
  - Dynamic pricing loaded from RevenueCat packages
  - Automatic monthly equivalent calculation for yearly plan
  - Loading states with ActivityIndicator
  - Haptic feedback on all interactions
  - Error handling for failed purchases/restores
  - Close button (X) in top-right corner
- **User Flow**:
  1. User sees premium dark gradient paywall
  2. Selects yearly (default) or monthly plan
  3. Taps "Continue" button
  4. RevenueCat handles purchase
  5. Auto-closes on success
- **Files Modified**:
  - `src/screens/PaywallScreen.tsx` - Complete redesign matching reference image
- **Result**: Premium, conversion-optimized paywall with dark gradient aesthetic that matches modern subscription app standards

### Big Red Record Button with Countdown Timer (Latest)
- **Redesigned Record Button**: Large, bold red button without borders
  - **Size**: 80x80px (up from 64x64)
  - **Color**: Bright red (#EF4444) with red glow shadow effect
  - **No Borders**: Clean, borderless design for modern aesthetic
  - **Inner Circle**: Darker red inner circle (#DC2626) when ready to record
  - **Recording State**: White square appears when recording (stop indicator)
- **3-2-1 Countdown Timer**: Automatic countdown before recording starts
  - **Display**: Large white numbers (3, 2, 1) appear in the center of the record button
  - **Timing**: 1 second between each countdown number
  - **Visual Feedback**: Numbers displayed in bold, 3xl font size
  - **Button Disabled**: Record button is disabled during countdown to prevent double-taps
  - **Flow**: User taps record → sees "3" → "2" → "1" → recording starts automatically
- **Enhanced Shadow**: Red glow effect with 8-point elevation for depth
- **Haptic Feedback**: Strong haptic impact when pressed

### Record Screen Controls (Reverted to Original Design)
- **Original Control Layout Restored**: Reverted to the clean, simple control design
- **Resizable & Draggable Text Container**:
  - Text is now displayed in a semi-transparent black container (65% opacity)
  - **Drag to Move**: Users can drag the text container anywhere on the screen when NOT recording
  - **Resize from Bottom-Right Corner**: Single resize handle at bottom-right corner
    - **Single Handle**: Blue circular button (44px) with Maximize2 expand icon
    - **Bottom-Right**: Drag right to make wider, drag down to make taller
    - Handle uses Animated.View with same transform as container for smooth, lag-free movement
    - Width range: 30% to 95% of screen width
    - Height range: 20% to 80% of screen height
  - **Enhanced Visual Resize Indicator**:
    - Blue circular button (44px) with white Maximize2 expand icon (24px)
    - White border (2px) around button
    - Extra large touch area (80x80px) for reliable grabbing
    - Very high z-index (200) ensures handle is always on top
    - Strong shadow and elevation effects (elevation: 10) make handle stand out
    - Blue border appears around container while resizing
    - Haptic feedback on grab and release
  - **Smooth Animation Architecture**:
    - Handle positioned OUTSIDE text container to avoid touch conflicts
    - Container uses `pointerEvents="box-none"` to allow handle touches
    - Handle uses same `textPan` Animated.Value as container - moves in perfect sync
    - No delay or lag when dragging container - handle follows immediately
    - Tracks initial size on resize start for smooth, predictable resizing
    - Position calculated dynamically in pixels based on container size
  - Allows seeing yourself/camera view through the semi-transparent background
  - Container is locked in place during recording to prevent accidental movement
  - Rounded corners (16px) with padding for a polished look
  - Position is constrained to screen bounds with intelligent boundary checking
- **Smooth Voice-Adaptive Scrolling**:
  - **Adaptive Voice Detection**: Uses adaptive threshold that learns from user's speech level
  - **Smooth Scroll Animation**: Text scrolls smoothly with animated transitions (no more jerky jumps)
  - **Real-Time Speech Analysis**: Analyzes audio metering every 100ms for responsive word advancement
  - **Intelligent Pause Detection**: Automatically pauses word advancement when user stops speaking (1+ second of silence)
  - **Speed-Responsive**: Word advancement adapts to the speed slider (60-240 WPM range)
  - **Precise Timing Control**: Separate tracking for speech detection and word advancement timing
  - **Smart Timing**: Won't advance words too quickly (minimum 50% of expected word duration)
  - **Optimal Viewing Position**: Current word is kept at 30% from top for comfortable reading
  - **Clean State Management**: Properly resets all voice detection state between recordings
  - **Bug Fix**: Fixed timing logic that was causing reference errors
- **Control Layout**:
  - **When Not Recording**:
    - Control row: 4 control buttons (Font size, Speed, Start point, Effects)
    - Bottom row: Timer (left), Record button (center), Camera flip (right)
  - **When Recording**:
    - Speed controls: Two buttons (- Red / + Green) with WPM display
    - Bottom row: Timer (left), Stop button (center), empty space (right)
- **Control Functions**:
  1. **Font size**: Opens slider to adjust font size
  2. **Speed**: Opens slider to adjust reading speed
  3. **Start point**: Opens slider to choose where to start in script
  4. **Effects**: Placeholder for future effects
  5. **Speed +/-**: Adjust speed in real-time during recording with WPM display
  6. **Record/Stop**: Large white button with red circle/square icon
  7. **Camera Flip**: Toggle between front and back camera
  8. **Resize**: Now handled by the expand button on the text field itself (removed from control bar)
- **Visual Design**:
  - Clean header with back button (left) and menu button (right)
  - Removed Live and Rec badges for cleaner UI
  - Semi-transparent black background (black/60) on control overlay
  - Semi-transparent container (65% opacity) for teleprompter text
  - White icons with labels underneath
  - Clean, minimal design with good spacing
- **Files Modified**:
  - `src/screens/TeleprompterScreen.tsx:426-466,590-621,771-818,826-874` - Single bottom-right resize handle with synchronized animation, removed resize control button
- **User Experience**: Fully customizable text container with smooth voice-adaptive scrolling and lag-free resize control directly on the text field

### RevenueCat Subscription Integration
- **Subscription Products Created**:
  - Monthly subscription: $5.99/month
  - Yearly subscription: $49.99/year (saves ~30%)
- **RevenueCat Configuration**:
  - Created "premium" entitlement for LyricCue Pro access
  - Set up products in both Test Store and App Store
  - Configured packages: $rc_monthly and $rc_annual
  - All products attached to the premium entitlement
- **Paywall Integration**:
  - Replaced custom paywall with RevenueCat's native paywall UI
  - Uses the paywall design you created in RevenueCat dashboard
  - Handles purchases, restores, and dismissals with haptic feedback
  - Automatically closes on successful purchase or restore
- **Files Modified**:
  - `src/screens/PaywallScreen.tsx` - Now uses RevenueCatUI.Paywall component
- **Note**: To push products to App Store for TestFlight/production, you need to manually add your App Store Connect API credentials (P8 key file, Key ID, and Issuer ID) in RevenueCat dashboard under the App Store app settings.

### Take Detail Screen with Subtitle Language Selection
- **Full-Screen Video Player Interface**: Completely redesigned take detail screen matching modern video editing apps
- **Design Features**:
  - **Video Player** (occupies most of screen):
    - Full-screen video display with thumbnail/video content
    - Top overlay with back button, "Teleprompter.com" branding, and delete button
    - Center playback controls (Rewind 10s, Play/Pause, Forward 10s)
    - Bottom progress bar with time stamps (0:00 / -0:12 format)
  - **Bottom Controls Section**:
    - Horizontally scrollable edit action buttons (130x130):
      1. Mirror Video (FlipHorizontal2 icon)
      2. Clean Audio (AudioWaveform icon)
      3. Add Subtitles (MessageSquare icon) - Opens language selection
      4. Resize Video (Crop icon)
    - Large icons (size 56) with labels
    - Orange Share button at bottom
  - **Subtitle Language Bottom Sheet**:
    - Beautiful dark modal (bg: #2a2a2a) with rounded corners
    - "Select language" title
    - Scrollable language list (34 languages):
      - English, Arabic, Bulgarian, Catalan, Chinese (Simplified/Traditional), Croatian, Czech, Danish, Dutch, Finnish, French, German, Greek, Hebrew, Hindi, Hungarian, Indonesian, Italian, Japanese, Korean, Malay, Norwegian, Polish, Portuguese, Romanian, Russian, Slovak, Spanish, Swedish, Thai, Turkish, Ukrainian, Vietnamese
    - Highlighted selection with darker background (#4a4a4a)
    - Yellow/orange "Select" button at bottom (#F5A623)
    - Smooth animations with haptic feedback
- **User Flow**:
  1. Click on take → Full-screen video editor view
  2. Tap "Add Subtitles" button
  3. Bottom sheet slides up with language options
  4. Select language → Tap "Select" button
  5. Subtitles are generated in selected language
- **Files Created**:
  - `src/components/SubtitleLanguageBottomSheet.tsx` - Language selection bottom sheet component
- **Files Modified**:
  - `src/screens/TakeDetailScreen.tsx` - Complete redesign with video-first layout
  - `App.tsx:258` - Added VideoEditor to hideTabBarScreens array
- **Technical Details**:
  - Uses @gorhom/bottom-sheet for smooth modal animations
  - Snap points: 50% and 75% of screen
  - Dark backdrop with 0.8 opacity
  - Haptic feedback on all interactions
  - Auto-scrollable language list with proper padding
- **Result**: Professional, mobile-native video editing interface with deep subtitle functionality

### Video Editor as Default Take View
- **Navigation Update**: Clicking on a take now opens the VideoEditor screen instead of the TakeDetail screen
- **Files Modified**:
  - `src/screens/TakesScreen.tsx:201` - Changed navigation target from "TakeDetail" to "VideoEditor"
- **User Flow**: Takes list → Click take → Video Editor with full editing interface

### Dark Mode Video Editor Screen
- **New Video Editor Interface**: Created sleek iOS-style video editing screen inspired by CapCut/TikTok editor
- **Design Features**:
  - **Pure Black Background**: Dark mode interface with high contrast white text
  - **Header Overlay**:
    - Top center: "Teleprompter.com" branding in orange pill badge with indicator dot
    - Top left: Gold/orange back button (ChevronLeft icon)
    - Top right: Red delete button (Trash icon)
  - **Video Player Area** (68% of screen):
    - Placeholder video container with dark gray background
    - Glassmorphic playback controls overlay:
      - Center: Large play/pause button with translucent white background
      - Left: Replay 10s button (RotateCcw with "10" label)
      - Right: Forward 10s button (RotateCw with "10" label)
    - Progress bar at bottom with white progress indicator and time labels
  - **Editing Toolbar** (Horizontally Scrollable):
    - 10 professional editing tools with icons and labels:
      1. Trim Video (Scissors)
      2. Export Raw Video (Upload)
      3. Clean Audio (AudioWaveform)
      4. Add Subtitles (MessageSquare)
      5. Resize Video (Crop)
      6. Mirror Video (FlipHorizontal) - Active by default
      7. Add Watermark (Shield)
      8. Blur Background (User)
      9. Replace Background (ImageIcon)
      10. Add Intro/Outro (Megaphone)
    - Active state: Orange background (#FB923C) with black icon
    - Inactive state: Dark gray (bg-neutral-800) with white icon
    - Tool labels turn orange when active
    - Smooth horizontal scrolling with hidden scrollbar
  - **Share Button**:
    - Full-width prominent orange button (#F97316) at bottom
    - Bold black text, rounded corners
    - Orange glow shadow effect
    - Safe area aware padding
- **Mobile-Native Design Principles**:
  - Clean, minimal interface matching iOS video editors
  - Haptic feedback on all interactions (light/medium/success)
  - Responsive touch targets (44px+ tap areas)
  - Glassmorphism effects for overlays
  - Typography optimized for mobile (various sizes for hierarchy)
- **Navigation**: Registered as "VideoEditor" in ProjectsStack
- **Files Modified**:
  - `src/screens/VideoEditorScreen.tsx` - New screen component
  - `App.tsx` - Added import and registered screen in ProjectsStack
- **Usage**: Navigate with `navigation.navigate('VideoEditor', { videoUri: 'path/to/video' })`
- **Result**: Professional, conversion-ready video editor matching modern iOS app standards

### Optimized Onboarding Screens with Screenshots
- **Added Screenshots**: Replaced large icon circles with actual app screenshot placeholders
- **Optimized for No Scrolling**: Reduced all spacing, padding, and font sizes to fit content perfectly on screen
- **Changes by Screen**:
  - **Step 0 (Welcome)**:
    - Reduced app icon (100→90px), title (32→28px), subtext (17→15px)
    - Compacted feature icons (44→40px) and spacing (16→13px gap)
    - Added bottom padding to prevent button cutoff
  - **Step 1 (How It Works)**:
    - Reduced title (28→26px), numbered badges (40→36px)
    - Decreased spacing between steps (20→16px gap)
    - Compacted text (18→17px titles, 15→14px descriptions)
    - Reduced top padding (20→10px)
  - **Step 2 (Voice-Activated Scrolling)**:
    - Replaced 100px icon circle with 280px screenshot container
    - Added mic icon overlay badge in bottom right
    - Reduced all text sizes and spacing
    - Compacted benefits card (padding 20→16px, gap 16→12px)
    - Uses app icon as placeholder (can be replaced with actual screenshots)
  - **Step 3 (Eye Contact Correction)**:
    - Replaced 100px icon circle with 280px screenshot container
    - Added eye icon overlay badge in bottom right
    - Reduced all text sizes and spacing
    - Compacted benefits card (padding 20→16px, gap 16→12px)
    - Uses app icon as placeholder (can be replaced with actual screenshots)
  - **Step 4 (Content Type Selection)**: Already optimized, no scrolling
- **Screenshot Implementation**:
  - Image components use `require("../../assets/icon.png")` as placeholder
  - Can be easily replaced with actual app screenshots
  - Icon overlay badges show feature type (Mic for voice, Eye for eye contact)
- **Layout Strategy**:
  - Used `justifyContent: "space-between"` for flexible spacing
  - Reduced top padding universally (20→10px)
  - Decreased all margins and gaps proportionally
  - Shortened descriptive text where possible
- **Files Modified**:
  - `src/screens/OnboardingScreen.tsx` - Added Image import, optimized all 5 steps
- **Result**: Beautiful onboarding that fits perfectly without scrolling, with visual screenshots showing app features

### Beautiful Premium Paywall Screen
- **New Premium Paywall**: Created stunning paywall screen inspired by Bevel Pro's elegant design
- **Design Features**:
  - **Dark Gradient Background**: Beautiful purple-blue gradient (matches premium app aesthetic)
  - **Hero Section**:
    - App icon with glowing rainbow border effect
    - "Upgrade to LyricCue Pro" title
    - "Max out LyricCue's capabilities" subtitle
  - **Clean Feature List**: 3 minimalist feature items with colorful icons:
    - ✨ Access to All Features (gold) - AI scripts, premium avatars
    - 🎥 Unlimited Videos (red) - Record without restrictions
    - 📁 Advanced Organization (cyan) - Folders, cloud sync
  - **Side-by-Side Pricing**:
    - Yearly plan ($4.17/mo) with "Save 30%" badge
    - Monthly plan ($5.99/mo)
    - Radio button selection with white fill indicator
    - Glassmorphic card backgrounds
  - **Prominent CTA**: White "Continue" button with shadow
  - **Contextual Fine Print**: Changes based on selected plan
  - **Close Button**: Subtle X in top right corner
- **Design Principles**:
  - Dark, premium aesthetic
  - Minimal, focused content
  - Clear visual hierarchy
  - Mobile-native iOS patterns
  - Glassmorphism and subtle shadows
- **Navigation**: "Upgrade to Pro" button in Profile screen opens paywall
- **Files Modified**:
  - `src/screens/PaywallScreen.tsx` - Completely redesigned to match Bevel Pro aesthetic
  - `App.tsx` - Already registered in both stacks
  - `src/screens/ProfileScreen.tsx` - Already wired up to navigate
- **Result**: Elegant, conversion-optimized paywall matching modern premium app standards

### Profile Screen Cleanup
- **Removed Duplicate Button**: Removed "Reset Onboarding" button from Settings section
- **Reason**: This was redundant with the "Watch Tutorial" button which provides the same functionality
- **Result**: Cleaner, more streamlined Settings section with no duplicate features

### Notification Bell Moved to Projects Screen Header
- **UI Reorganization**: Removed notifications tab from bottom bar and moved notification access to Projects screen header
- **Changes Made**:
  - **App.tsx**:
    - Removed NotificationsTab from bottom tab bar (now only Projects and Profile tabs)
    - Added NotificationsScreen to ProjectsStack navigator for stack-based navigation
    - Added 'Notifications' to hideTabBar screens list
  - **ProjectsScreen.tsx**:
    - Updated notification bell (top right) to navigate to NotificationsScreen instead of opening modal
    - Removed Modal component and showNotifications state
    - Bell icon shows badge count when there are active video generation jobs
  - **NotificationsScreen.tsx**:
    - Updated header to match ProjectsScreen and ProfileScreen style
    - Replaced SafeAreaView with BlurView header with proper spacing (insets.top + 12)
    - Fixed header cropping issue - title now has proper padding and is not cut off
    - Consistent liquid glass theme with blur effect and border
- **Navigation Flow**: Tap bell icon → Navigate to full NotificationsScreen (with back button)
- **Result**: Cleaner bottom tab bar with only essential tabs, consistent header styling across all screens

### Audio Recording C++ Exception Fixes
- **Fixed**: "non-std C++ exception" errors caused by improper audio recording cleanup
- **Root Causes Addressed**:
  - Multiple audio recordings created without proper cleanup
  - Audio mode not being reset properly between recordings
  - Recording status callbacks causing native crashes
  - State cleanup happening in wrong order
- **Changes Made**:
  - **TeleprompterScreen.tsx**:
    - Added proper audio mode reset with delay before new recording
    - Changed from `setOnRecordingStatusUpdate` to inline callback in `createAsync`
    - Clear recording ref before stopping to prevent access after cleanup
    - Added proper error handling with try-catch blocks for audio mode operations
  - **AIVoiceInputScreen.tsx**:
    - Store recording in temp variable before cleanup
    - Reset audio mode after stopping recording
    - Added proper error handling for audio mode operations
  - **AIVoiceInputBottomSheet.tsx**:
    - Store recording in temp variable before cleanup
    - Reset audio mode after stopping recording
    - Added cleanup useEffect on unmount to properly dispose recordings
- **Result**: Audio recording now works reliably without native crashes

### Notifications Screen with Current/Past Tab Switching
- **Complete Implementation**: Full-featured notifications system with tabbed interface for current and past notifications
- **FIXED: Notifications Now Appear**: Fixed critical Zustand subscription issue where components weren't reactively re-rendering when notifications were added
  - **Root Cause**: Components were subscribing to getter functions instead of the notifications object itself
  - **Solution**: Changed to subscribe directly to the notifications object and compute filtered lists in the component
  - **Result**: Notifications now appear instantly when generated, badge updates in real-time
- **Automatic Notifications**: Notifications are generated automatically when:
  - **Script Generation**: When you create or generate a new teleprompter script
  - **Recording Complete**: When you finish recording a video with the teleprompter
  - **AI Video Complete**: When AI video generation finishes successfully
- **Tab Interface**:
  - **Current Tab**: Shows unread notifications and recent notifications (within 24 hours)
  - **Past Tab**: Shows read notifications and older notifications (24+ hours old)
  - **Tab Switcher**: Clean iOS-style segmented control with blue highlight
  - **Badge Count**: Unread count displayed on the Notifications tab icon
- **Notification Features**:
  - **5 Notification Types**:
    - Video Complete (green) - Video export finished
    - AI Generation (blue) - AI script/content ready
    - Project Update (orange) - New takes or project changes
    - Collaboration (purple) - Team invites or shared content
    - System (gray) - App updates and optimizations
  - **Rich Content**: Each notification shows icon, title, message, and timestamp
  - **Unread Indicator**: Blue dot on unread notifications
  - **Time Formatting**: Smart relative timestamps (Just now, 5m ago, 2h ago, 3d ago, or full date)
- **Interactions**:
  - **Tap Notification**: Mark as read and navigate (if action URL provided)
  - **Delete Button**: Swipe-friendly trash icon on each notification
  - **Mark All Read**: Quick action button when viewing current notifications
  - **Pull to Refresh**: Refresh notifications list
- **Design**:
  - **Liquid Glass Theme**: Consistent with app's minimalistic iOS design
  - **Color-Coded Icons**: Each notification type has distinct color and icon
  - **Smooth Animations**: Fade in/out, spring layout animations
  - **Empty States**: Beautiful empty states for both tabs with helpful messages
  - **Haptic Feedback**: Light haptics on tap, medium on delete, success on mark all read
- **State Management**:
  - **Zustand Store**: Persistent storage with AsyncStorage
  - **Smart Filtering**: Automatically sorts notifications into current vs past
  - **Efficient Selectors**: Component only subscribes to needed data
- **Dev Tools**:
  - **Seed Notifications**: Profile > Dev Tools > "Seed Sample Notifications" - adds test data
  - **Clear All**: Profile > Dev Tools > "Clear All Notifications" - removes all notifications
- **Navigation**:
  - Added as middle tab between Projects and Profile
  - Bell icon with reactive badge showing unread count (updates automatically)
  - Integrated into existing bottom tab navigation
- **Files Created**:
  - `src/state/notifications.ts` - Zustand store with notification types and actions
  - `src/screens/NotificationsScreen.tsx` - Main notifications UI with tabs
  - `src/utils/seedNotifications.ts` - Dev helper for testing notifications
- **Files Modified**:
  - `App.tsx` - Added NotificationsTab with reactive badge, fixed subscription to notifications object
  - `src/screens/NotificationsScreen.tsx` - Fixed subscription to notifications object for reactive updates
  - `src/screens/ProfileScreen.tsx` - Added dev tools for seeding/clearing notifications
  - `src/screens/TeleprompterScreen.tsx` - Added notification when recording completes
  - `src/screens/AIScriptLoadingScreen.tsx` - Added notification when AI script generation completes
  - `src/state/videoGeneration.ts` - Added notification when AI video generation completes
  - `src/state/notifications.ts` - Added debug logging for troubleshooting

### Native iOS Selection Mode for Projects Screen
- **Complete Implementation**: Native iOS-style multi-selection interface for managing projects and folders
- **Design**: Matches native iOS Files app and Photos app selection patterns
- **Header Changes in Selection Mode**:
  - **Top Left**: "Select All" / "Deselect All" button (blue iOS link style)
  - **Title**: Changes from "Projects" to "Select Items"
  - **Top Right**: "Done" button (orange rounded button) replaces three-dots menu
- **Bottom Toolbar**: Native iOS-style blur toolbar positioned above tab bar
  - **Move Button (Left)**: FolderInput icon with label, opens dropdown to select destination folder
    - Shows "Home folder" option to remove from folders
    - Lists all available folders
    - Disabled (grayed out) when folders are selected or no projects selected
  - **Delete Button (Right)**: Trash icon with label (red color #FF3B30)
    - Shows confirmation alert before deletion
    - Disabled (grayed out) when nothing is selected
- **Selection UI**:
  - Circular checkmarks appear on selected items (blue fill with white checkmark)
  - Blue border highlights selected projects/folders
  - Works in both grid and list view modes
  - Projects and folders can be selected together
- **Functionality**:
  - Enter selection mode: Press three-dots menu → Select, or long-press any item → Select from context menu
  - Select All: Selects all visible projects and folders (in current view)
  - Deselect All: Clears all selections when all are selected
  - Move: Moves selected projects to chosen folder (folders cannot be moved)
  - Delete: Batch delete with confirmation, removes selected projects/folders
  - Done: Exits selection mode and clears selections
- **Native iOS Design Elements**:
  - BlurView toolbar with translucent background
  - Proper spacing and icon sizing (28px icons, 10px font)
  - iOS standard colors (#007AFF blue, #FF3B30 red, #FF9500 orange)
  - Haptic feedback on all interactions
  - Smooth transitions and animations
- **Light & Dark Mode Support**:
  - All UI elements adapt to theme
  - Toolbar background and text colors change appropriately
  - Disabled states show proper opacity in both modes
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Added Select All handler, updated header UI for selection mode, replaced bottom action bar with native iOS toolbar
- **User Experience**:
  - Intuitive iOS-native interaction patterns
  - Clear visual feedback for selections
  - Easy bulk operations for organization
  - Non-destructive with confirmation prompts

### Educational Onboarding Flow - No Scrolling Required
- **Complete Rebuild**: New 5-step educational onboarding flow that fits entirely on screen without scrolling
- **User Experience Focus**: Can skip at any time with "Skip" button (Step 0) or "X" button (Steps 1-4)
- **Educational Content**: Teaches users about the teleprompter features before asking them to use it
- **Full Light & Dark Mode Support**: Properly styled for both themes with iOS-standard colors
- **5-Step Flow**:
  1. **Step 0 - Welcome & Value Proposition**: App icon, headline "Never Forget Your Lines", three feature highlights (Voice-Activated Scrolling, Eye Contact Correction, AI Script Writing) with icons and descriptions. Skip button in top-right.
  2. **Step 1 - How It Works**: Educational screen explaining the 4-step process (Write/Generate Script → Position Camera → Start Recording → AI Enhancement). Progress bar with X to exit.
  3. **Step 2 - Voice-Activated Scrolling**: Large mic icon, explanation of voice tracking with 3 benefits (No Manual Scrolling, Perfect Timing, Natural Flow) in a card layout.
  4. **Step 3 - AI Eye Contact Fix**: Large eye icon, explanation of eye contact correction with 3 benefits (Perfect Eye Contact, Read Comfortably, Professional Results) in a card layout.
  5. **Step 4 - What Are You Creating?**: Optional personalization step with 4 content type options (Social Media, YouTube, Business, Education). Can select or skip to complete onboarding.
- **Key Design Features**:
  - **No Scrolling**: Every step fits completely on screen - all content visible without scrolling
  - **Always Escapable**: Skip button on first screen, X close button on all other screens
  - **Progress Indicator**: Shows "X of 4" with animated progress bar on steps 1-4
  - **Proper Color Scheme**:
    - Dark Mode: Black background (#000000), cyan primary (#0EA5E9), white text
    - Light Mode: White background (#FFFFFF), iOS blue primary (#007AFF), black text
  - **Large Touch Targets**: Buttons are 16px padding, cards are 18px padding
  - **Smooth Animations**: Fade-in transitions, progress bar animation, button press states
  - **Haptic Feedback**: Light haptics on all button presses
- **Layout Strategy**:
  - Uses `justifyContent: "space-between"` to separate content from bottom button
  - Fixed button at bottom of screen (not absolutely positioned)
  - All text and icons sized to fit viewport without overflow
  - Feature cards use `gap` for consistent spacing
- **Educational Philosophy**:
  - Shows value first (Step 0: why use this app)
  - Explains how it works (Step 1: the process)
  - Details key features (Steps 2-3: voice & eye tracking)
  - Personalizes experience (Step 4: content type)
  - No forced account creation - users can skip and explore
- **Files Modified**:
  - `src/screens/OnboardingScreen.tsx` - Complete rewrite with 5-step flow, no scrolling, skip buttons
  - `src/state/onboarding.ts` - referralSource field (tracks "organic" or "skipped")
- **Testing**: To test onboarding, go to Profile > Settings > Reset Onboarding, then close and reopen the app

### Fixed Onboarding Button & Screenshot Display
- **MAJOR FIX: Buttons Now Fully Visible**:
  - Fixed absolutely positioned button containers that were causing visibility issues
  - Buttons now properly positioned at bottom with explicit background color matching theme
  - Removed reliance on `buttonContainerBg` - now directly using `colors.background`
  - Added proper SafeArea handling with conditional padding (insets.bottom + 8 for devices with notch, 20 for others)
  - Fixed ScrollView padding (120px bottom) to prevent content being hidden behind buttons
  - Progress bar container now has explicit background to prevent transparency issues
  - All buttons (Get Started & Continue) guaranteed visible in both light and dark modes
- **Screenshot Display Fix**:
  - Screenshots now only display after images are preloaded (`imagesLoaded` check)
  - Prevents blank spaces where screenshots should appear
  - Maintains proper sizing at 48% screen height with contain resizeMode
  - Removed problematic `resizeMethod` prop that can cause display issues
- **Reset Onboarding Tool**:
  - Added "Reset Onboarding" button in Profile > Settings
  - Allows easy testing of onboarding flow without reinstalling app
  - Shows alert to close and reopen app to see changes
- **Files Modified**:
  - `src/screens/OnboardingScreen.tsx` - Complete button positioning overhaul, screenshot display fix
  - `src/screens/ProfileScreen.tsx` - Added reset onboarding debug button

### Apple-Inspired Onboarding Flow with Clean Simple Buttons
- **Design Inspiration**: Clean, minimalistic Apple-style design matching modern app aesthetics (inspired by Kaai)
- **7-Step Onboarding Flow**:
  1. **Welcome Screen** - Clean introduction with app icon and "Get Started" CTA
  2. **AI Script Generation** - Feature showcase with real screenshot and key benefits
  3. **AI Video Generation** - Feature showcase with real screenshot and capabilities
  4. **Teleprompter & Captions** - Feature showcase with real screenshot and features
  5. **Main Goal Question** - Interactive selection of user's primary use case (6 options)
  6. **Experience Level** - User selects their content creation experience (3 levels)
  7. **Content Type** - Multi-select of content types they'll create (5 options)
- **Simple, Clean Continue Button**:
  - **Light Mode**: iOS blue solid background (#007AFF) with white text
  - **Dark Mode**: White solid background with black text
  - Large and easy to tap (18px text, 18px vertical padding, 16px border radius)
  - Consistent design across all screens
  - Smooth press animations with scale and opacity
  - Disabled state shows subtle gray background with muted text
  - No gradients or blur effects - just clean, simple, and beautiful
- **Instant Image Loading**:
  - Images preloaded at module level using require() for instant display
  - No loading delays or flickering when switching between screens
  - Image.prefetch() ensures all screenshots are cached on mount
  - Smooth, seamless transitions between feature screens
- **Full Dark/Light Mode Support**:
  - **Light Mode**: Pure white backgrounds, black text, iOS blue buttons
  - **Dark Mode**: Pure black backgrounds (#000000), white text, white buttons
  - All colors, borders, and UI elements adapt automatically
  - Progress bar changes color based on theme
  - Buttons remain highly visible and beautiful in both modes
- **Apple Design Principles**:
  - Clean, minimalist typography (SF Pro style)
  - Generous white space and padding
  - Smooth animations and haptic feedback
  - Progress bar with back button navigation
  - Large, tappable selection cards with emojis
  - Simple, no-nonsense button design
- **Layout Optimization**:
  - Titles positioned at top of screen (after progress bar)
  - Smaller screenshots (25% screen height) to prevent scrolling
  - Screenshot placed after description, before bullet points
  - Fixed bottom button always visible without scrolling
  - Proper spacing ensuring all content fits viewport
  - Smooth scrolling only when necessary
- **Interactive Features**:
  - Animated progress bar showing completion percentage
  - Scrollable content for all feature and question screens
  - Single-select and multi-select card interactions
  - Disabled continue button until questions are answered
  - Back button navigation through all steps
  - Smooth fade-in animations on step transitions
- **Real App Screenshots**:
  - Shows actual app interfaces for each feature (25% screen height)
  - Instant loading with no delays
  - Screenshots: AI script editor, AI video player, projects/folders
  - Optimally sized to prevent scrolling
- **User Preference Collection**:
  - Captures primary use case (social media, YouTube, presentations, etc.)
  - Records experience level (beginner, intermediate, professional)
  - Tracks content types (talking head, tutorials, vlogs, etc.)
  - Stored in Zustand with AsyncStorage for personalization
- **Files Modified**:
  - `src/screens/OnboardingScreen.tsx` - Complete redesign with Apple aesthetic, simple clean buttons, and instant image loading

### Enhanced Onboarding with User Preferences & Real App Screenshots
- **Interactive User Needs Survey**: Captures user preferences to personalize their experience
- **3 Feature Showcase Screens with Real App Screenshots**:
  1. **Record with Teleprompter** - Real screenshot of video recording with live teleprompter
  2. **AI Video Generation** - Real screenshot of AI video creation interface
  3. **Smart Script Editor** - Real screenshot of script management and projects
  4. **Personalization Form** - Interactive survey to capture user needs
- **User Preference Questions**:
  - **Primary Use Case**: Multi-select cards (Social Media, YouTube, Presentations, Education, Marketing, Personal)
  - **Experience Level**: Single-select options (Beginner, Intermediate, Advanced)
  - **Content Type**: Multi-select cards (Talking Head, Tutorials, Interviews, Vlogs, Testimonials, Announcements)
- **Enhanced Design Features**:
  - Real app screenshots (50% screen width, 35% screen height) showing actual app features
  - Fully scrollable layout ensuring all content is accessible on any screen size
  - Compact design with smaller icons (120x120) and reduced font sizes
  - Interactive form with checkmark animations
  - Feature bullet points highlighting key capabilities
  - Disabled "Get Started" button until all questions answered
  - Beautiful gradient backgrounds that transition between steps
  - Smooth animations throughout (fade, scale, slide)
- **Layout Improvements**:
  - ScrollView implementation for both feature screens and form
  - Proper safe area handling with dynamic padding
  - Next button always visible and accessible
  - Responsive design that works on all screen sizes
- **State Management Enhancement**:
  - Stores `userPreferences` object with all survey responses
  - Can be used to customize app experience, recommend features, or show relevant tips
  - Persistent storage using Zustand + AsyncStorage
- **Files Modified**:
  - `src/state/onboarding.ts` - Added UserPreferences interface and storage
  - `src/screens/OnboardingScreen.tsx` - Complete rewrite with real screenshots, ScrollView, and form
- **Screenshots Used**:
  - `assets/image-1763659179.png` - Video playback with AI-generated content
  - `assets/image-1763153029.png` - AI script generation interface
  - `assets/image-1763209091.png` - Projects and folders management

### Audio/Video Synchronization with FFmpeg (Latest)
- **CRITICAL FIX**: AI-generated videos now play YOUR EXACT SCRIPT instead of random Sora audio
- **Problem Identified**: Previously, Sora-generated videos had their own embedded audio (random speech), and the ElevenLabs audio (with your script) was saved separately but never merged
- **Solution Implemented**: FFmpeg integration to merge ElevenLabs audio with Sora video
- **How It Works**:
  1. ElevenLabs generates perfect voice narration with your exact script text
  2. Sora generates realistic video of person speaking
  3. FFmpeg replaces Sora's audio track with ElevenLabs audio (your script)
  4. Final video has correct lip movements AND your exact script audio
- **Technical Implementation**:
  - Installed `ffmpeg-kit-react-native@6.0.2` for native FFmpeg support
  - New `mergeVideoWithAudio()` function in videoGeneration service
  - FFmpeg command: `-i video -i audio -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 -shortest output.mp4`
  - Replaces video audio track without re-encoding video (fast processing)
  - AAC audio encoding for compatibility
- **Updated Progress Flow**:
  1. Generating narration (0-20%)
  2. Processing with AI (20-70%)
  3. Merging audio & video (70-100%)
- **User Experience**: Generated videos now perfectly match your script with synchronized audio
- **Files Modified**:
  - `src/services/videoGeneration.ts:2,28-64,300-346` - Added FFmpeg merging, updated generation flow
  - `src/screens/AIVideoGenerationScreen.tsx:108-112` - Updated progress stages
  - `package.json` - Added ffmpeg-kit-react-native dependency

### Interactive Video Player Controls (Latest)
- **Tap to Show/Hide Controls**: Single tap anywhere on video toggles controls visibility
- **Fully Functional Slider**: Drag slider to seek to any position in the video instantly
- **Skip to End Button**: New button (⏩) to jump to end of video
- **Three Control Buttons**:
  - Replay (↺) - Start from beginning
  - Play/Pause (▶/⏸) - Center button, larger size
  - Skip to End (⏩) - Jump to 500ms before end
- **Time Display**: Current time and duration shown above slider (MM:SS format)
- **Smart Behavior**:
  - Controls show initially, auto-hide after 3 seconds when playing
  - Controls stay visible when paused
  - Tap to bring controls back anytime
  - X button (top right) always visible for exit
- **Implemented in Both Players**:
  - VideoPlayerModal (Take preview from project screen)
  - VideoPlaybackScreen (Full playback from navigation)
- **Files Modified**:
  - `src/components/VideoPlayerModal.tsx` - Complete rewrite with interactive controls
  - `src/screens/VideoPlaybackScreen.tsx` - Added tap controls, slider, skip button

### Avatar-Specific Video Generation with Physical Descriptions
- **Detailed Avatar Descriptions**: Each avatar now has specific physical features for accurate video generation
- **Problem Solved**: Previously, generated videos didn't match the selected avatar's appearance
- **Physical Descriptions Include**:
  - Hair color, style, and length
  - Facial features (beard, glasses, smile)
  - Age range
  - Clothing details
  - Ethnicity/complexion
- **Realistic Video Prompts**:
  - Emphasizes "realistic, unfiltered video like real footage"
  - "Natural skin tones, no filters, no effects"
  - Professional camera settings (shallow depth of field, natural lighting)
  - Script text NO LONGER included in video prompt (prevents confusion)
- **Example Descriptions**:
  - Isabella: "A woman in her mid-20s with long dark brown hair, warm complexion, natural smile"
  - Marcus: "A Black man in his 30s with short hair, warm smile, wearing a red t-shirt"
  - Noah: "An Asian man in his mid-20s with short dark hair, friendly smile, wearing a green jacket over striped shirt"
- **Files Modified**:
  - `src/screens/AIVideoScreen.tsx:47-219,359-361` - Added videoPrompt field to each avatar, updated generation prompt

### AI Video Generation & Preview Improvements
- **Full Script Usage**: Video generation now uses the complete script text instead of truncating to first 100 characters
  - All sentences and paragraphs are included in the video generation prompt
  - Ensures Sora 2 Pro generates videos that match the entire script content
- **Full-Screen Video Preview**: Generated videos now display in full-screen mode
  - Black background for immersive viewing experience
  - Video fills entire screen using ResizeMode.CONTAIN
  - Close (X) button and Save button positioned as overlays on top corners
  - Playback controls centered at bottom with semi-transparent backgrounds
- **Improved Navigation Flow**: Exiting video preview now returns to Takes screen
  - VideoPlayback screen navigates directly to Takes screen with proper projectId
  - Newly generated video appears in the Takes list
  - Seamless workflow from generation → preview → takes management
- **Fixed Video Player Controls** (All Screens): X button and all controls now work correctly and are highly visible
  - **PERMANENT X BUTTON**: X button now stays visible at all times, even when other controls hide
  - **HIGH VISIBILITY**: Bright white background (rgba(255,255,255,0.95)) with black icon for maximum contrast
  - Increased button size from 40px to 48px (w-12 h-12) for easier tapping
  - Added shadow/elevation for depth and prominence against black background
  - X button moved outside the `showControls` conditional so it's always accessible
  - Restructured z-index hierarchy (100 for controls, 1 for tap area) for proper touch event handling
  - Added `pointerEvents="box-none"` to container views to allow touches to pass through
  - Tap area for show/hide controls positioned behind control buttons in render order
  - Play/Pause and progress controls hide/show on tap, but X button remains permanently visible
  - Fixed in both VideoPlayerModal (Take screen preview) and VideoPlaybackScreen (full playback)
- **Technical Details**:
  - X button styling: 48x48px white circle (rgba(255,255,255,0.95)) with black X icon (26px, stroke 2.5) and drop shadow
  - X button positioned outside conditional rendering (always rendered, not dependent on showControls state)
  - Video player uses absolute positioning with proper z-index layering (zIndex: 100 for controls)
  - Container Views use `pointerEvents="box-none"` to prevent blocking touch events
  - Tap area placed first in render order within controls section (zIndex: 1)
  - Navigation updated to pass scriptId through entire flow
- **Files Modified**:
  - `src/components/VideoPlayerModal.tsx:121-137` - X button moved outside showControls conditional, always visible
  - `src/screens/VideoPlaybackScreen.tsx:88-150` - Fixed z-index, pointer events, and visibility for X/Save buttons

### Full-Screen Video Player with Playback Controls
- **Full-Screen Video Playback**: Tapping the play button on Take screen now opens a full-screen video player
- **Portrait Mode Optimized**: Video displays in portrait orientation with proper aspect ratio
- **Playback Controls**:
  - Play/Pause button in center of screen
  - Tap anywhere to show/hide controls
  - Progress bar at bottom showing current position and duration
  - Time displays (current/total) for easy tracking
  - Close button (X) in top right to exit full-screen
- **Smart Control Behavior**:
  - Controls auto-hide after 3 seconds when playing
  - Tap screen to toggle controls visibility
  - Loading indicator shown while video loads
  - Video auto-replays when it ends
- **Seamless Experience**:
  - Modal presentation for immersive viewing
  - Status bar hidden for distraction-free playback
  - Black background for professional appearance
  - Smooth animations and transitions
- **Technical Details**:
  - New `VideoPlayerModal` component using expo-av
  - Uses ResizeMode.CONTAIN for proper portrait display
  - Managed playback state with play/pause toggle
  - Progress tracking with millisecond precision
  - Proper cleanup on modal close (stops and unloads video)
- **Files Modified**:
  - `src/components/VideoPlayerModal.tsx` - New full-screen video player component
  - `src/screens/TakeDetailScreen.tsx:7,42,165,277-281` - Integrated video player modal

### Enhanced AI Video Prompts with Script Content & Language
- **Script-Aware Video Generation**: Video prompts now include a preview of the actual script text
- **Language-Specific Prompts**: Sora video generation prompts now explicitly specify the language being spoken
- **Improved Context**: First 100 characters of script included in prompt to guide visual generation
- **Multi-language Support**: Language name (e.g., "French", "Spanish") repeated multiple times in prompt
- **Important Note About Audio**:
  - Sora generates videos with embedded audio that may not perfectly match the script
  - ElevenLabs generates correct French/multilingual audio separately
  - Currently, the Sora video plays with its own audio track
  - For best results, keep scripts concise and the prompt helps guide Sora's content
  - Future enhancement: Audio/video merging for perfect synchronization
- **Files Modified**:
  - `src/screens/AIVideoScreen.tsx:307-348` - Enhanced video prompt with script preview and language specifications

### Multilingual Voice Generation for AI Videos
- **Language-Aware Voice Synthesis**: AI video generation now uses the script's language for voice narration
- **Automatic Language Detection**: Script language is extracted from the project and passed through the entire video generation pipeline
- **ElevenLabs Multilingual Support**:
  - Uses `eleven_flash_v2_5` model for English scripts
  - Automatically switches to `eleven_multilingual_v2` model for non-English languages
  - Supports all 10 languages: English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic
- **End-to-End Language Flow**:
  - Script language stored in OutputScript.language field
  - ProjectDetailScreen passes scriptLanguage when navigating to AIVideo
  - AIVideoScreen receives and passes language to generation
  - ElevenLabs TTS API uses appropriate model based on language
- **User Experience**:
  - French scripts generate French narration
  - Spanish scripts generate Spanish narration
  - All non-English scripts use proper native pronunciation
  - Consistent language experience from script to video
- **Technical Details**:
  - Language parameter added to VideoGenerationOptions interface
  - generateSpeech() function updated with language parameter
  - Model selection logic: `language === 'en' ? 'eleven_flash_v2_5' : 'eleven_multilingual_v2'`
  - Language defaults to 'en' if not specified for backward compatibility
- **Files Modified**:
  - `src/services/videoGeneration.ts:3-9,30-57,263-267` - Added language parameter and multilingual model support
  - `src/screens/ProjectDetailScreen.tsx:376` - Pass script language on navigation
  - `src/screens/AIVideoScreen.tsx:196,327` - Receive and forward language parameter
  - `src/screens/AIVideoGenerationScreen.tsx:19,54` - Extract and pass language to job
  - `src/state/videoGeneration.ts:102` - Pass language to video generation service

### Multilingual AI Script Generation Support
- **Language Selection**: AI script generator now properly uses the selected source language when generating scripts
- **Supported Languages**: Full support for 10 languages:
  - English, Spanish, French, German, Italian
  - Portuguese, Chinese, Japanese, Korean, Arabic
- **Language-Aware Prompts**: Gemini AI prompts updated to explicitly instruct script generation in the selected language
- **End-to-End Language Support**: Language parameter flows through entire generation pipeline:
  - UI selection → API generation → script processing
- **User Experience**:
  - Select any language from the Source Language dropdown
  - Scripts are generated entirely in the chosen language
  - Natural, conversational tone maintained across all languages
  - Professional structure (Hook → Content → CTA) in any language
- **Technical Details**:
  - System and user prompts include language name with strong emphasis
  - Language code passed to LyricCueProcessor for proper text processing
  - Logging includes language parameter for debugging
  - Language names mapped from ISO codes (en, es, fr, de, it, pt, zh, ja, ko, ar)
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx:16,52,67,101-230` - Added language parameter extraction, passing, and prompt updates

### AI Video Generation: Portrait Mode & Thumbnail Support
- **Portrait-Mode Video Generation**: AI videos now generate in vertical 9:16 portrait format optimized for mobile viewing
- **Person-to-Camera Style**: Updated video prompts to generate videos of people speaking directly to the camera, not B-roll footage
- **Automatic Thumbnails**: AI-generated videos now have thumbnails extracted and displayed on the Takes screen
- **Enhanced Prompts**: Video generation prompts now specify:
  - Portrait mode (9:16 aspect ratio)
  - Person speaking directly to camera
  - Professional framing (chest-up, centered)
  - Eye contact with camera
  - Natural gesturing and presentation style
  - Clean, simple backgrounds
- **User Experience**:
  - Videos match the app's mobile-first design
  - Thumbnails visible immediately on Takes screen for easy identification
  - Project thumbnails automatically updated with AI video thumbnails
  - Consistent with user-recorded video experience
- **Technical Details**:
  - Default video size changed from 1280x720 (landscape) to 720x1280 (portrait)
  - Thumbnail extraction at 1-second mark using expo-video-thumbnails
  - Prompts dynamically constructed based on selected avatar gender and accent
  - Fallback handling if thumbnail generation fails
- **Files Modified**:
  - `src/screens/AIVideoScreen.tsx:307-328` - Enhanced video prompt generation
  - `src/screens/AIVideoGenerationScreen.tsx:54` - Changed default to portrait mode
  - `src/services/videoGeneration.ts:91` - Updated default size parameter
  - `src/state/videoGeneration.ts:1-9,149-202` - Added thumbnail generation and project thumbnail updates

### Fixed Drag-and-Drop for Newly Created Folders
- **Bug Fix**: Resolved issue where newly created folders wouldn't accept drag-and-drop after deleting and recreating a folder
- **Root Cause**: Folder tracking objects (`folderRefs`, `folderScales`, `folderLayouts`) were not being cleaned up when folders were deleted, causing new folders with different IDs to lack position data for collision detection
- **Solution**: Added `useEffect` hook that monitors the folders array and automatically cleans up cached entries for deleted folders
- **User Experience**:
  - Drag-and-drop now works consistently for all folders, including newly created ones
  - No more stale folder references causing interaction failures
  - Seamless folder management workflow
- **Technical Details**:
  - useEffect tracks `folders` dependency and removes refs/scales/layouts for non-existent folder IDs
  - Ensures collision detection always has current folder position data
  - Maintains proper memory management by cleaning up unused references
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:1,68-79` - Added useEffect import and cleanup logic

### Enhanced Background Video Generation with Visual Feedback
- **Notification Bell**: Added notification bell icon with badge count in Projects screen header
- **Real-Time Visual Feedback**:
  - Loading indicator with progress percentage appears on project cards during generation
  - Spinning loader icon in grid view, progress badge in list view
  - Apple-style blue accent with subtle background glow
- **Notification Drawer**: Tap bell icon to see all active video generations with live progress
  - Beautiful empty state when no videos are generating
  - Each job shows project name, avatar, voice, progress bar, and status
  - Real-time progress updates
- **Placeholder Takes**: Generating videos appear immediately in Takes screen with "Generating..." label
  - Shows progress while video is being created
  - Automatically replaced with actual video when complete
  - Removed on failure to keep Takes clean
- **Smart Navigation**: Exiting generation screen returns to Projects home, not back through navigation stack
- **User Experience**:
  - Always know which projects have videos being generated
  - Monitor multiple video generations simultaneously
  - No need to wait on generation screen - full multitasking support
  - Seamless integration with existing recording/take workflow
- **Technical Details**:
  - Placeholder takes created immediately with empty URI and "Generating..." custom name
  - Library store integration for automatic take management
  - Real-time progress tracking visible on project cards
  - Badge count shows total active jobs across all projects
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Added notification bell, badge, modal, and loading indicators
  - `src/screens/AIVideoGenerationScreen.tsx` - Navigation to Projects screen, removed duplicate save logic
  - `src/state/videoGeneration.ts` - Placeholder take creation and management

### Background Video Generation with Notifications
- **Background Processing**: Video generation now continues in the background when you exit the screen
- **Exit Button**: Added X button in top-right corner to dismiss the generation screen while keeping generation active
- **Push Notifications**: Get notified when your video is ready with a notification you can tap to view
- **Auto-Save as Take**: Generated videos are automatically saved as takes in your project
- **State Management**: New `videoGeneration` store tracks all active generation jobs
- **User Experience**:
  - No need to stay on the generation screen - multitask while your video generates
  - Clear messaging: "You can exit this screen and we'll notify you when your video is ready"
  - Notification includes video title and plays a sound
  - Tap notification to jump directly to video playback
  - Automatic save with metadata: "AI Generated: [Avatar Name]"
- **Technical Details**:
  - `useVideoGenerationStore` manages background jobs with progress tracking
  - Expo Notifications configured for foreground and background alerts
  - Job completion automatically triggers notification and navigation
  - Videos saved with full metadata (duration, file size, notes)
- **Files Created**:
  - `src/state/videoGeneration.ts` - New background generation state management store
- **Files Modified**:
  - `src/screens/AIVideoGenerationScreen.tsx` - Refactored to use background store, added exit button
  - `src/screens/AIVideoScreen.tsx` - Pass scriptId for auto-save functionality
  - `src/screens/ProjectDetailScreen.tsx` - Pass scriptId when navigating to AI Video

### Upgraded to Sora 2 Pro for Higher Fidelity Video Generation
- **Model Upgrade**: Switched from `sora-2` to `sora-2-pro` for higher quality video generation
- **Benefits**:
  - Higher fidelity video output
  - Better visual quality and detail
  - Improved rendering of complex scenes
  - Support for higher resolutions (up to 1920x1080)
- **Technical Details**:
  - Model parameter updated in video generation service
  - File naming updated to reflect Pro tier (`sora2pro-video-*.mp4`)
  - All existing features and error handling remain intact
- **Files Modified**:
  - `src/services/videoGeneration.ts:89` - Updated model to 'sora-2-pro'
  - `src/services/videoGeneration.ts:228` - Updated file naming convention
  - `src/services/videoGeneration.ts:79` - Updated function documentation

### Redesigned AI Video Generation Loading Screen
- **Apple Minimalistic Design**: Completely redesigned with clean, spacious Apple-style aesthetics
- **Design Improvements**:
  - **Pure Colors**: Solid Apple Blue (#007AFF) instead of gradients for cleaner look
  - **Refined Typography**: SF Pro-inspired font sizes (17pt body, larger titles) with tighter tracking
  - **Subtle Animations**: Gentle pulse and rotation on main icon using native driver for 60fps
  - **Cleaner Progress Bar**: Thinner (1px) solid color bar instead of gradient
  - **Simplified Stages**: Reduced from 4 to 3 stages with clearer, action-oriented labels
  - **Better Spacing**: Generous whitespace (mb-12) between sections for breathing room
  - **Refined Icons**: Smaller, lighter stroke weights (1.5-2) for icon consistency
  - **Error State**: Minimalist error design with soft red background and centered layout
- **User Experience**:
  - Smooth 60fps animations with `useNativeDriver: true`
  - Consistent 17pt font size for better readability (iOS standard)
  - Bullet separator (·) between avatar and voice name
  - Removed unnecessary "Finalizing" stage for cleaner flow
- **Files Modified**:
  - `src/screens/AIVideoGenerationScreen.tsx` - Complete redesign with Apple minimalistic principles

### Fixed Selection Mode Bottom Bar Overlap
- **Bug Fix**: Fixed bottom action bar overlapping with native tab bar in selection mode
- **Solution**: Added 80px padding to account for bottom tab bar height
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:1440` - Increased paddingBottom to `insets.bottom + 80`

### Fixed Drag and Drop to Folders - Major Improvement
- **Bug Fix**: Completely rebuilt drag-and-drop system to fix project snap-back issue
- **Root Cause**:
  - Folder position measurements were becoming stale during drag operations
  - The system only measured folder positions once at drag start, but didn't account for layout changes
  - State synchronization issues caused `hoveredFolder` to be `null` at drop time despite showing as hovered during drag
  - Collision detection was failing because cached folder positions didn't match actual positions
- **Solution**:
  - **Continuous Position Tracking**: Folder positions are now updated on every drag move event
  - **Local State Management**: Added `currentHoveredFolder` variable scoped to each PanResponder to maintain accurate state
  - **Improved Collision Detection**: Added 10px buffer/hitbox around folders for easier dropping
  - **Better Async Handling**: Folder position updates properly chained with `.then()` to ensure measurements complete before collision checks
  - **Removed Excessive Logging**: Cleaned up debug console logs that were causing noise
- **User Experience Improvements**:
  - Projects now reliably drop into folders without snapping back
  - More forgiving hit detection with 10px buffer around folder boundaries
  - Smooth haptic feedback only when hovering state changes (no repeated haptics)
  - Success haptic on successful drop, light haptic on drop outside folder
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:45-57` - Added `dragStartPositions` and `projectRefs` for tracking
  - `src/screens/ProjectsScreen.tsx:371-414` - Completely rebuilt collision detection and position update logic
  - `src/screens/ProjectsScreen.tsx:416-529` - Rebuilt PanResponder with local state and continuous position tracking

### AI Video Generation Error Handling
- **Improved Error Handling**: Enhanced error handling for OpenAI Sora video generation API
- **Retry Logic**: Added automatic retry with backoff for server errors (5xx status codes)
  - Up to 3 retry attempts with 5-second delays between retries
  - Separate retry logic for network errors and server errors
- **Better Error Messages**:
  - Parse and display user-friendly error messages from OpenAI API
  - Show HTTP status codes and detailed error descriptions
  - Clearer failure messages for end users
- **Robust Polling**: Video status polling now handles transient failures gracefully
- **Files Modified**:
  - `src/services/videoGeneration.ts:112-185` - Enhanced pollVideoStatus with retry logic and better error parsing
  - `src/services/videoGeneration.ts:81-119` - Improved createVideoJob error handling
  - `src/services/videoGeneration.ts:202-245` - Improved downloadVideo error handling

### Multi-Select with Delete and Folder Actions
- **Selection Mode**: Long-press or use context menu "Select" option on any project or folder to enter selection mode
- **Multi-Select Support**:
  - Select multiple projects and/or folders by tapping on them in selection mode
  - Visual feedback with blue borders and checkmarks on selected items
  - Selection count displayed in bottom action bar
- **Bottom Action Bar**:
  - **Cancel button**: Exit selection mode (left side)
  - **Selection count**: Shows number of selected items (center)
  - **Move to Folder**: Only visible when projects are selected (no folders). Opens dropdown menu to move selected projects to a folder
  - **Delete button**: Delete all selected items with confirmation (right side, red trash icon)
- **User Experience**:
  - Drag handles replaced with checkboxes in list view during selection mode
  - Checkmarks appear in top-right corner of cards in grid view
  - Blue borders (3px) highlight selected items
  - Haptic feedback for all selection actions
  - Folders can be deleted (scripts inside remain untouched)
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:5` - Added Check, Trash2, FolderInput icons
  - `src/screens/ProjectsScreen.tsx:40-43` - Added selection state management
  - `src/screens/ProjectsScreen.tsx:273-359` - Added selection handler functions
  - `src/screens/ProjectsScreen.tsx:506,534-543,554-572` - Grid view selection UI and handlers
  - `src/screens/ProjectsScreen.tsx:603-614` - Added Select option to grid project context menu
  - `src/screens/ProjectsScreen.tsx:706-716,724-749` - List view selection UI with checkbox replacement
  - `src/screens/ProjectsScreen.tsx:816-827` - Added Select option to list project context menu
  - `src/screens/ProjectsScreen.tsx:1101,1123-1125,1142-1160` - Folder selection UI and handlers
  - `src/screens/ProjectsScreen.tsx:1236-1247` - Added Select option to folder context menu
  - `src/screens/ProjectsScreen.tsx:1403-1501` - Bottom action bar with delete and move to folder actions

### Grid View for Scripts
- **New View Mode**: Projects screen now supports Grid and List view modes
- **Grid View**:
  - Displays scripts in a 2-column grid layout
  - Shows script text preview in a card with rounded corners
  - Script title displayed below each card
  - Similar to folder view but for scripts
- **List View**:
  - Previous horizontal card design with drag handle, thumbnail, title, date, and recording count
  - Maintains all existing functionality
- **Toggle Between Views**: Use the view mode option in the Projects screen header menu
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:419-564` - Added grid view rendering in renderProjectCard
  - `src/screens/ProjectsScreen.tsx:1214` - Updated scripts container to support flex-wrap for grid layout
  - `src/screens/ProjectsScreen.tsx:473` - Script text extracted from item.script.script array

### Drag and Drop Projects to Folders
- **Enhanced UX**: Projects can now be dragged and dropped into folders using a dedicated drag handle
- **Implementation**:
  - Added drag handle icon (GripVertical) to the left side of each project card
  - Touch and drag the handle icon to move projects
  - Folders highlight in blue when hovering over them during drag
  - Haptic feedback on drag start, folder hover, and successful drop
  - Smooth animations for drag, scale, and drop actions
  - ScrollView disabled during drag to prevent gesture conflicts
  - Pan responder blocks native responders and prevents termination
- **How to Use**:
  1. Touch the grip icon (three horizontal lines) on any project card
  2. Drag the project over a folder (card will follow your finger)
  3. The folder will turn blue and scale up when hovering
  4. Release to drop the project into the folder
- **Technical Details**:
  - `onPanResponderTerminationRequest: false` - Prevents ScrollView from stealing gestures
  - `onShouldBlockNativeResponder: true` - Ensures drag responder takes priority
  - `scrollEnabled={!draggingProject}` - Disables scrolling during drag operations
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:5` - Added GripVertical icon import
  - `src/screens/ProjectsScreen.tsx:286-387` - Drag and drop system with gesture blocking
  - `src/screens/ProjectsScreen.tsx:444-450` - Added drag handle to project cards
  - `src/screens/ProjectsScreen.tsx:709` - Disabled ScrollView during drag

### Create Tab Removed
- **Navigation Simplification**: Removed the Create tab from the bottom navigation bar
- **Reason**: All creation features are now accessible directly from the Projects screen, making the Create tab redundant
- **Current Bottom Navigation**:
  - Projects Tab (main screen with all creation features)
  - Profile Tab (user profile and settings)
- **Files Modified**:
  - `App.tsx:19,213-228` - Removed CreateScreen import and CreateTab screen from Tab.Navigator

### Import Video Feature
- **New Feature**: Users can now import videos from their device library
- **Purpose**: Import videos to add captions later (caption feature coming soon)
- **Implementation**:
  - **New ImportVideoScreen**: Full-featured video import screen (`src/screens/ImportVideoScreen.tsx`)
  - **Video Picker**: Uses expo-image-picker to select videos from media library
  - **Video Storage**: Copies imported videos to app's document directory
  - **Thumbnail Generation**: Automatically generates video thumbnails using expo-video-thumbnails
  - **Library Integration**: Creates script and recording entries for imported videos
- **User Flow**:
  - Click Plus button next to "Scripts" in ProjectsScreen or "Import Video" in CreateTab
  - Select "Import Video" from the menu
  - Choose a video from your device library
  - Preview the video with native controls
  - Save the video to your library
  - Video is stored and ready for captioning (future feature)
- **UI/UX**:
  - Beautiful liquid glass themed interface
  - Video preview with native playback controls
  - Empty state with clear call-to-action
  - Processing indicator during save
  - Success confirmation with navigation back
  - Full-screen experience with hidden tab bar
- **Benefits**:
  - ✅ Easy video import from device library
  - ✅ Video preview before saving
  - ✅ Automatic thumbnail generation
  - ✅ Proper file management and storage
  - ✅ Ready for future caption features
  - ✅ Consistent with app's design language
- **Files Created**:
  - `src/screens/ImportVideoScreen.tsx` - Complete video import screen
- **Files Modified**:
  - `App.tsx:30` - Added ImportVideoScreen import
  - `App.tsx:79` - Added ImportVideo screen to ProjectsStack.Navigator
  - `App.tsx:186` - Added 'ImportVideo' to hideTabBarScreens list
  - `src/screens/ProjectsScreen.tsx:983` - Updated "Import Video" dropdown to navigate to ImportVideo screen
  - `src/screens/CreateScreen.tsx:59-66` - Updated "Import Video" button to navigate to ImportVideo screen

### Record No Script Navigation
- **New Feature**: Direct navigation to recording screen from Projects tab
- **Implementation**:
  - **New RecordScreen**: Created dedicated screen component (`src/screens/RecordScreen.tsx`)
  - **Navigation**: Updated ProjectsScreen's "Record No Script" dropdown to navigate to Record screen
  - **Tab Bar**: Record screen added to hideTabBarScreens list for full-screen recording experience
- **User Flow**:
  - Click Plus button next to "Scripts" header in ProjectsScreen
  - Select "Record No Script" from dropdown menu
  - Directly opens recording screen (TeleprompterScreen with empty script)
  - Bottom navigation bar is hidden for immersive recording
  - Back button returns to Projects screen
- **Benefits**:
  - ✅ One-click access to recording from Projects tab
  - ✅ Full-screen recording experience without bottom nav bar
  - ✅ Consistent navigation pattern across app
  - ✅ Clean separation of concerns with dedicated RecordScreen
- **Files Created**:
  - `src/screens/RecordScreen.tsx` - Wrapper for TeleprompterScreen with empty script
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:972` - Updated navigation to "Record" screen
  - `App.tsx:29` - Added RecordScreen import
  - `App.tsx:77` - Added Record screen to ProjectsStack.Navigator
  - `App.tsx:183` - Added 'Record' to hideTabBarScreens list

### AI Magic Writer Bottom Sheet Modal
- **New Feature**: Beautiful Apple-inspired bottom sheet modal for AI script generation
- **Design**: Sleek, minimalistic design matching the app's liquid glass theme
- **Implementation**:
  - **@gorhom/bottom-sheet**: Used for native iOS bottom sheet feel
  - **Multiple Snap Points**: 50%, 75%, and 95% (including full-screen mode)
  - **Backdrop**: Semi-transparent backdrop with tap-to-close
  - **Pan Down to Close**: Enabled for intuitive iOS gesture
- **UI Components**:
  - **Header**: "Generate with AI" title with close button
  - **Topic Input**: Large multiline text area with paste button
  - **Paragraphs Slider**: Visual slider from 1-5 with orange accent
  - **Format Options**: Speech, TikTok/Reels, YouTube Shorts, Advertisement, Sales Pitch
  - **Tone Options**: Professional, Casual, Serious, Funny, Informative, Flirtatious
  - **Generate Button**: Large orange gradient button with sparkle icon
- **Color Scheme**:
  - Orange accent color (#FF9800) for active states
  - Dark/light mode support matching app theme
  - Proper text contrast and blur effects
- **User Experience**:
  - ✅ Single modal replaces multi-step flow
  - ✅ All options visible at once
  - ✅ Can expand to full screen for more content
  - ✅ Native iOS gestures and animations
  - ✅ Haptic feedback on all interactions
  - ✅ Clipboard paste functionality
- **Integration**:
  - NewScriptScreen: AI Writer button opens modal
  - ProjectDetailScreen: AI Writer button opens modal
  - Passes parameters to AIScriptLoading screen
- **Files Created**:
  - `src/components/AIWriterBottomSheet.tsx` - Reusable bottom sheet component
- **Files Modified**:
  - `src/screens/NewScriptScreen.tsx` - Added modal integration
  - `src/screens/ProjectDetailScreen.tsx` - Added modal integration

### Fixed Bottom Controls Position
- **Problem**: Action buttons (AI Writer, Record, AI Video) were floating in the middle of the screen instead of sitting at the bottom
- **Root Cause**: The controls had `paddingBottom: insets.bottom + 100` which was originally needed when the tab bar was visible. After hiding the tab bar, this extra 100px padding pushed controls too far up from the bottom.
- **Solution**: Reduced bottom padding from `insets.bottom + 100` to `insets.bottom + 20`
- **Screens Fixed**:
  - NewScriptScreen - Controls now sit properly at bottom
  - ProjectDetailScreen - Controls now sit properly at bottom
- **Benefits**:
  - ✅ Controls are easily reachable at bottom of screen
  - ✅ Better use of screen space
  - ✅ More intuitive UX with controls where users expect them
  - ✅ Consistent with iOS design patterns
- **Files Modified**:
  - `src/screens/NewScriptScreen.tsx:215` - Changed paddingBottom from 100 to 20
  - `src/screens/ProjectDetailScreen.tsx:262` - Changed paddingBottom from 100 to 20

### Fixed Native Bottom Tab Bar Visibility
- **Problem**: Bottom tab bar was always displaying on all screens, even detail screens where it should be hidden. Individual tab items would hide but the tab bar container remained visible.
- **Root Cause Analysis**:
  - First attempt: `tabBarStyle` with `display: 'none'` doesn't work with native bottom tabs
  - Second attempt: `tabBarItemHidden` has iOS limitation - doesn't hide when the hidden route is focused
  - Native tabs only support `backgroundColor` in `tabBarStyle`, not layout properties
- **Final Solution**: Use custom `tabBar` prop to conditionally render null
  - **onStateChange Handler**: Listen to navigation state changes to detect current screen
  - **Custom tabBar Function**: Set `tabBar={hideTabBar ? () => null : undefined}` to completely hide the tab bar
  - **State Management**: Track hide/show state with React state
  - **Recursive Route Detection**: Properly traverse nested navigation state to find the active screen
- **Implementation Details**:
  - Added `hideTabBar` state to track visibility (line 124)
  - Added `onStateChange` to NavigationContainer that detects screen changes (lines 162-196)
  - Applied `tabBar={hideTabBar ? () => null : undefined}` to Tab.Navigator (line 205)
  - When `hideTabBar` is true, returns null function that renders nothing
  - When `hideTabBar` is false, uses undefined to render default native tab bar
  - Removed `tabBarItemHidden` approach (doesn't work when route is focused)
  - Removed broken `tabBarStyle.display/height` approaches (not supported by native tabs)
- **Screens Where Tab Bar Hides**:
  - NewScript, AIWriterSelection, AIVoiceInput, AIScriptLoading
  - AIVideo, AIVideoGeneration, VideoPlayback
  - ProjectDetail, Takes, TakeDetail, FolderView
- **Benefits**:
  - ✅ Tab bar **completely disappears** on detail screens (not just hidden items)
  - ✅ Works reliably with native `react-native-bottom-tabs` library
  - ✅ No visual glitches, leftover tab bar, or animation issues
  - ✅ Proper immersive full-screen experience on detail views
- **Files Modified**:
  - `App.tsx:4` - Removed unused `getFocusedRouteNameFromRoute` import
  - `App.tsx:124` - Added `hideTabBar` state
  - `App.tsx:162-196` - Added `onStateChange` handler with recursive route detection
  - `App.tsx:205` - Applied custom `tabBar` prop to conditionally render null

### Code Cleanup
- **Removed Unused Code**: Cleaned up unnecessary code throughout the codebase
  - **Deleted Files**:
    - `src/components/ViewOptionsModal.tsx` - Replaced by native Zeego DropdownMenu
    - `src/state/rootStore.example.ts` - Unused example file
  - **ProjectsScreen.tsx Cleanup**:
    - Removed unused icon imports (Bell, FolderIcon, ChevronDown, ChevronUp)
    - Removed unused library imports (ImagePicker, Sharing)
    - Removed unused functions (handleTakePhoto, handleChooseFromLibrary, handleExportProject)
    - Removed unused store selector (updateScriptThumbnail)
    - Replaced debug console.log with TODO comment
  - **Zero Breaking Changes**: All functionality preserved and working
- **Benefits**:
  - Smaller bundle size and faster app performance
  - Cleaner, more maintainable codebase
  - Easier for developers to understand the code
  - Reduced TypeScript checking time
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx` - Removed unused imports, functions, and store selectors

### Native Dropdown Menu for Projects Options
- **Zeego DropdownMenu Implementation**: Replaced the three-dot menu modal with a native dropdown menu
  - **Native Look & Feel**: Uses Zeego library for cross-platform native menus (SF Symbols on iOS, Material icons on Android)
  - **Press to Open**: Menu opens on normal press (not long-press) for better UX
  - **All Features Preserved**:
    - Select mode option (placeholder for future implementation)
    - View Mode selection (Grid/List) with checkboxes
    - Sort By selection (Name/Date) with checkboxes
  - **Native Checkboxes**: Uses DropdownMenu.CheckboxItem for proper native checkbox behavior
  - **Organized Sections**: Menu items grouped with labels and separators
  - **Haptic Feedback**: All interactions provide appropriate haptic feedback
- **Implementation**:
  - Replaced ViewOptionsModal with Zeego DropdownMenu
  - Used DropdownMenu.Trigger with asChild pattern for custom button styling
  - Implemented CheckboxItem components for view mode and sort options
  - Added SF Symbols icons (checkmark.circle, square.grid.2x2, list.bullet, textformat, calendar)
  - Removed modal state management and ViewOptionsModal import
- **User Experience**:
  - Faster access to options (no modal animation delay)
  - Native platform behavior and appearance
  - Better accessibility with native menu components
  - Consistent with iOS/Android design guidelines
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:10-11` - Added DropdownMenu import, removed ViewOptionsModal import
  - `src/screens/ProjectsScreen.tsx:40` - Removed showViewOptionsModal state
  - `src/screens/ProjectsScreen.tsx:701-780` - Replaced Pressable button with DropdownMenu.Root structure
  - `src/screens/ProjectsScreen.tsx:1078-1080` - Removed ViewOptionsModal component from render

### Consistent Header Design Across All Tabs
- **Unified Header Style**: All three main tabs (Projects, Create, Profile) now have consistent header styling
  - **Same Font Size**: All headers use `LiquidGlassTheme.typography.sizes.xl` (24px) for consistency
  - **Centered Alignment**: All tab titles are centered horizontally in the header
  - **Liquid Glass Effect**: All tabs use BlurView with the same intensity (60), tint, and styling
  - **Theme-Aware**: Headers adapt to dark/light mode with consistent background colors
- **Implementation**:
  - Updated CreateScreen to remove subtitle and center the title
  - Updated ProfileScreen to add BlurView header matching Projects and Create tabs
  - All headers now use the same padding, border, and blur styling
- **User Experience**:
  - Professional, consistent navigation experience across all tabs
  - Clean, minimal design following iOS design principles
  - Headers perfectly aligned for visual harmony
- **Files Modified**:
  - `src/screens/CreateScreen.tsx:131-153` - Updated header to match consistent style, removed subtitle
  - `src/screens/ProfileScreen.tsx:1-10` - Added BlurView and LiquidGlassTheme imports
  - `src/screens/ProfileScreen.tsx:63-65` - Added cardBorder, blurTint, and headerBg theme variables
  - `src/screens/ProfileScreen.tsx:152-183` - Replaced large text header with BlurView header matching other tabs

### Bottom Tab Bar Visibility Management (FIXED)
- **Proper Native Tab Bar Hiding**: Bottom navigation now correctly hides on specific screens using getFocusedRouteNameFromRoute
  - **Hidden on Detail Screens**: Tab bar automatically hidden when viewing:
    - AI Magic Writer screens (AIWriterSelection, AIVoiceInput, AIScriptLoading)
    - Script screens (NewScript, ProjectDetail)
    - Recording screens (Takes, TakeDetail, VideoPlayback, TeleprompterScreen)
    - Video generation screens (AIVideo, AIVideoGeneration)
    - Folder view (FolderView)
  - **Liquid Glass Appearance**: Native bottom tabs with translucent blur effect using react-native-bottom-tabs
  - **Native Implementation**: Uses proper React Navigation helper getFocusedRouteNameFromRoute to determine current screen
  - **Theme-Aware**: Tab bar background adapts to dark/light mode with proper opacity rgba(0, 0, 0, 0.8) for dark and rgba(255, 255, 255, 0.8) for light
- **Implementation**:
  - Added getFocusedRouteNameFromRoute import from @react-navigation/native
  - Created getTabBarVisibility helper function that returns 'none' or 'flex' based on current route
  - Applied tabBarStyle with dynamic display property on ProjectsTab screen options
  - Individual screens (PrompterTab, CreateScreen) manage their own tab bar when showing TeleprompterScreen
  - Uses navigation.setOptions({ tabBarStyle: { display: 'none' } }) pattern that works with native bottom tabs
- **User Experience**:
  - Cleaner, more immersive experience when working with scripts or recording
  - No bottom navigation distraction during content creation or playback
  - Smooth transitions between screens with/without tab bar
  - Tab bar properly hides on ALL affected screens including record screen
- **Files Modified**:
  - `App.tsx:1-4` - Added getFocusedRouteNameFromRoute import
  - `App.tsx:69-120` - Simplified ProjectsStackNavigator (removed screenListeners)
  - `App.tsx:162-188` - Added getTabBarVisibility helper function with hideTabBarScreens array
  - `App.tsx:203-213` - Applied dynamic tabBarStyle to ProjectsTab with getTabBarVisibility
  - `App.tsx:36-61` - Updated PrompterTab to use navigation.setOptions for tab bar hiding
  - `src/screens/CreateScreen.tsx:23-28` - Updated to use navigation.setOptions for tab bar hiding
  - `src/screens/ProjectDetailScreen.tsx:37-38` - Removed redundant tab bar logic (now managed by App.tsx)

### AI Magic Writer - No Scrolling Required
- **Fixed Continue Button Always Visible**: All steps now display without needing to scroll
  - **Removed Outer ScrollView**: Replaced main ScrollView with regular View container to prevent entire page from scrolling
  - **FlatList for Languages**: Changed nested ScrollView to FlatList for contained, performant language list scrolling
  - **Absolute Button Positioning**: Continue button positioned absolutely at bottom with proper safe area padding (insets.bottom + 24px)
  - **Perfect Fit Layout**: All steps (Language, Length, Goal, Input) fit perfectly on screen without scrolling
  - **No Button Overlap**: Button always visible above bottom navbar with comfortable spacing
- **User Experience**:
  - Users see all options AND the Continue button simultaneously on every step
  - Language list scrolls independently within its container while button stays fixed
  - No more hunting for the Continue button by scrolling down
  - Immediate action visibility improves flow completion rate
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:2,382,513-618,977` - Replaced ScrollView with View, changed language list to FlatList, fixed button positioning

### AI Magic Writer UX Improvements
- **Improved Layout and Spacing**: AI Magic Writer flow now has better spacing and no scrolling required
  - **Language Flags**: Each language now displays with its country flag for better visual recognition
  - **Search Functionality**: Added search bar to quickly find languages across 33+ supported languages
  - **Show More Languages**: "Show more languages" button to expand beyond the 12 most common languages
  - **Better Button Spacing**: Increased button margins from 10px to 12px for better touch targets
  - **Fixed Continue Button Position**: Continue button now positioned absolutely at bottom, always visible above safe area
  - **No Overlapping**: Continue button no longer overlaps with bottom navbar
  - **Consistent Padding**: All steps now have consistent 20px bottom padding instead of excessive insets.bottom + 100px
- **Supported Languages**: 33 languages with flags:
  - Common: English 🇬🇧, Spanish 🇪🇸, French 🇫🇷, German 🇩🇪, Italian 🇮🇹, Portuguese 🇵🇹, Chinese 🇨🇳, Japanese 🇯🇵, Korean 🇰🇷, Arabic 🇸🇦, Hindi 🇮🇳, Russian 🇷🇺
  - Additional: Dutch 🇳🇱, Polish 🇵🇱, Turkish 🇹🇷, Swedish 🇸🇪, Danish 🇩🇰, Norwegian 🇳🇴, Finnish 🇫🇮, Greek 🇬🇷, Czech 🇨🇿, Hungarian 🇭🇺, Romanian 🇷🇴, Thai 🇹🇭, Vietnamese 🇻🇳, Indonesian 🇮🇩, Malay 🇲🇾, Hebrew 🇮🇱, Ukrainian 🇺🇦, Bulgarian 🇧🇬, Croatian 🇭🇷, Slovak 🇸🇰, Slovenian 🇸🇮
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:21-70,102-103,366-374,487-621,624-677,680-744,982-1038` - Added language flags, search bar, filtered languages function, improved spacing, fixed Continue button positioning

### Record Screen Tab Bar Hidden
- **Fixed Navigation Bar Visibility**: The record screen (TeleprompterScreen) no longer shows the bottom tab bar
  - **Full-Screen Recording Experience**: When recording from the Create tab's "Record No Script" button, the bottom navigation is now properly hidden
  - **Automatic Show/Hide**: Tab bar automatically hides when entering record mode and reappears when exiting
  - **Consistent Behavior**: Matches the behavior of other screens that show the TeleprompterScreen
- **Implementation**:
  - Added useEffect hook to CreateScreen to hide/show tab bar based on `showTeleprompter` state
  - Uses `navigation.getParent().setOptions({ tabBarStyle: { display: 'none' } })` to hide tab bar
  - Restores tab bar with `tabBarStyle: undefined` when exiting teleprompter
- **Files Modified**:
  - `src/screens/CreateScreen.tsx:1,19-33` - Added useEffect hook to manage tab bar visibility

### Drag-and-Drop Project Organization
- **Intuitive Drag-and-Drop**: Projects can now be moved to folders by dragging and dropping
  - **Long Press to Drag**: Long press (500ms) on any project card to initiate drag mode
  - **Visual Feedback**: Project card scales up (1.1x) and becomes semi-transparent (80% opacity) while dragging
  - **Animated Folders**: Folders scale up (1.08x) and change color when a project is dragged over them
  - **Blue Border Highlight**: Hovered folders get a blue border and light blue background
  - **Haptic Feedback**:
    - Medium haptic when drag starts (on long press)
    - Light haptic when hovering over a folder
    - Success haptic when successfully dropping into a folder
    - Light haptic when dropping outside folders
  - **Smooth Animations**: Spring animations with tension: 200, friction: 10 for polished feel
  - **Auto-Reset**: Drag state automatically resets after drop with smooth animation
  - **Context Menu Preserved**: Long-press context menu still works normally
- **Implementation Details**:
  - Uses React Native's PanResponder for gesture handling
  - Pressable's onLongPress (500ms delay) initiates drag mode
  - PanResponder only activates when in drag mode (draggingProject === projectId)
  - Animated.View for smooth scale and position transforms
  - Real-time collision detection between dragged card and folder boundaries
  - Folder layouts tracked via onLayout for accurate drop zones
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:372-484,516-530` - Fixed long-press drag initiation with handleLongPress function and updated PanResponder logic

### Project Organization with Folders
- **Folder Management System**: Projects/Scripts screen now supports organizing scripts into folders
  - **Folder Creation**: Tap the "+" button next to "Folders" heading to create new folders
  - **Folder Display**: Folders shown with orange folder icon and script count
  - **Collapsible Folders**: Tap folders to expand/collapse their contents
  - **Long Press Actions**: Long press folders to rename or delete them
  - **Scripts in Folders**: Scripts inside folders are displayed with proper indentation
  - **Move Scripts**: Long press any script and select "Move" to organize it into a folder
  - **Folder Selection Modal**: Beautiful modal to choose destination folder with blur effects
- **Enhanced Search Functionality**: Search bar at top filters both folders and scripts
  - **Real-time Filtering**: Searches across script titles and folder names
  - **Smart Results**: Shows folders containing matching scripts
- **Project Action Modal**: Long press any project to see action menu
  - **Select**: Enter selection mode (placeholder for future multi-select)
  - **Export**: Share project (placeholder for export functionality)
  - **Rename**: Quickly rename the project
  - **Move**: Move project to a folder
  - **Properties**: View detailed project information (creation date, recordings, folder, reading speed, tone)
  - **Delete**: Remove project with confirmation
- **View Options Modal**: Tap 3-dots menu (top right) for view options
  - **Select Mode**: Enter multi-select mode (placeholder)
  - **Grid/List Toggle**: Switch between grid and list view modes (currently list only)
  - **Sort Options**: Sort by Name (alphabetical) or Date (newest first)
- **State Management**: New folder store with Zustand for persisted folder data
- **Files Created**:
  - `src/state/folders.ts` - Folder state management with Zustand
  - `src/components/ProjectActionModal.tsx` - Long-press action modal for projects
  - `src/components/ViewOptionsModal.tsx` - View and sort options modal
  - `src/components/FolderSelectionModal.tsx` - Folder selection modal for moving scripts
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:1-741` - Complete redesign with folders, search, sorting, and modals

### Multi-Step Recording Flow with Script Configuration (Latest)
- **Enhanced Recording Screen**: AIVoiceInputScreen now collects essential script information before recording
  - **Step 1: Source Language**: User selects the language of their script from 12 options
    - Options: English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Hindi, Russian
    - Beautiful frosted glass cards with blue selection state
  - **Step 2: Script Length**: User chooses desired script duration
    - Options: 30 seconds, 60 seconds, 90 seconds, 120 seconds
    - Clear selection with iOS-style cards
  - **Step 3: Script Goal**: User specifies the purpose of their script
    - Options: Entertain (Make people laugh or enjoy), Persuade (Convince or influence viewers), Educate (Teach something valuable), Other (Different purpose)
    - Each option includes a helpful description
  - **Step 4: Voice/Text Input**: User records their idea or writes it out
    - Choice between Voice (microphone recording) or Text (keyboard input) mode
    - Same beautiful interface as before
  - **Progress Indicator**: Blue progress bars at the top show which step the user is on
  - **Back Navigation**: Back button (chevron left) allows users to go back and change their selections
  - **Data Flow**: All selections (sourceLanguage, scriptLength, scriptGoal) are passed to AIScriptLoading screen for script generation
  - **Result**: Much more context for AI script generation, leading to better, more targeted scripts
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:1-907` - Complete redesign with 4-step flow, added ChevronLeft icon, language/length/goal selection, progress indicator

### Record No Script Button Implementation
- **Quick Recording Feature**: "Record No Script" button now navigates directly to the recording screen
  - **Functionality**: Pressing the button opens TeleprompterScreen with an empty script
  - **Use Case**: Allows users to record videos without any teleprompter script
  - **Implementation**: Uses empty OutputScript with minimal structure (no script lines)
  - **Navigation**: Properly handles back navigation to return to Create screen
  - **Result**: Users can now quickly start recording without writing or generating a script
- **Files Modified**:
  - `src/screens/CreateScreen.tsx:1,11,17,41,94-120` - Added teleprompter state and empty script navigation

### Generate Script Button - Beautiful Gradient Design
- **Complete Button Redesign**: Replaced liquid glass BlurView with prominent LinearGradient button
  - **Active State (Text Entered)**:
    - Beautiful blue gradient from #007AFF to #0051D5
    - White bold text (fontWeight: 700, fontSize: 18)
    - Blue glow shadow for premium feel
  - **Disabled State (No Text)**:
    - Dark mode: Dark gray gradient (rgba(58,58,60) to rgba(44,44,46))
    - Light mode: Light gray gradient (rgba(229,229,234) to rgba(209,209,214))
    - Semi-transparent text
  - **Always Visible**: Button is now clearly visible in all themes and states
  - **Larger & Fuller Width**: Max width 320px with proper padding for better presence
  - **Enhanced Typography**: Larger 18px font with refined letter spacing
  - **Smooth Press Animation**: Opacity reduces to 0.85 when pressed
  - **Result**: Button is prominent, beautiful, and impossible to miss!
  - **Applied to Both Components**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:6,525-571` - Added LinearGradient import and new button design
  - `src/components/AIVoiceInputBottomSheet.tsx:4,456-501` - Replaced BlurView with LinearGradient design

### Generate Script Button Redesign
- **Improved Button Design**: Generate Script button now has better centering and proportions
  - **Centered Layout**: Button is now centered on screen instead of stretching full width
  - **Max Width**: Limited to 280px for better proportions and visual balance
  - **Reduced Border Radius**: Changed from 25px to 20px for more refined look
  - **Horizontal Padding**: Added 32px horizontal padding for better text spacing
  - **Reduced Vertical Padding**: Changed from 18px to 16px for more compact appearance
  - **Result**: Button looks more polished, centered, and proportional to the toggle buttons above
  - **Applied to Both Components**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:524,527,540,551-552` - Centered button and adjusted dimensions
  - `src/components/AIVoiceInputBottomSheet.tsx:456,459,472,484` - Centered button and adjusted dimensions

### Generate Script Button iOS 26 Liquid Glass Style
- **Liquid Glass Effect Applied**: Generate Script button now has the same frosted glass aesthetic as the toggle buttons
  - **Disabled State**:
    - Uses BlurView with frosted glass blur (intensity 70 dark / 50 light)
    - Transparent background with subtle border
    - Border color: `rgba(255, 255, 255, 0.15)` dark / `rgba(0, 0, 0, 0.15)` light
    - Semi-transparent text matching theme
  - **Active State**:
    - Blue (#007AFF) solid background with no blur
    - White bold text (fontWeight: 700)
    - No border
  - **Consistent Design**: Matches the iOS 26 liquid glass style of Voice/Text toggle buttons
  - **Enhanced Shadow**: Depth shadow adapts to theme (opacity 0.5 dark / 0.2 light)
  - **Applied to Both Components**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:525-568` - Wrapped button in BlurView with liquid glass styling
  - `src/components/AIVoiceInputBottomSheet.tsx:4,455-498` - Added BlurView import and liquid glass styling

### Generate Script Button Theme Fix
- **Improved Button Visibility**: Generate Script button now has better contrast in both light and dark modes
  - **Dark Mode**:
    - Disabled state: `rgba(58, 58, 60, 0.8)` background (more visible gray)
    - Disabled text: `rgba(255, 255, 255, 0.4)` (semi-transparent white)
  - **Light Mode**:
    - Disabled state: `rgba(142, 142, 147, 0.2)` background (light gray)
    - Disabled text: `rgba(60, 60, 67, 0.4)` (semi-transparent dark gray)
  - **Active State (Both Themes)**: Blue (#007AFF) background with white text and bold font (700)
  - **Result**: Button is clearly visible in both themes with proper disabled/enabled states
  - **Applied to Both Components**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:529-531,545-547,549` - Updated button colors and made text bold
  - `src/components/AIVoiceInputBottomSheet.tsx:460-462,472-475` - Updated button colors and made text bold

### AI Voice Input UX Improvements
- **Removed "Start Listening" Button**: Cleaned up the voice input screen by removing the redundant bottom button
  - Users can now simply tap the large circular "Tap to Start" button to begin recording
  - Streamlined interface with less clutter and more focus on the main recording action
- **Theme-Adaptive Toggle Button Text**: Selected toggle button text now adapts to the theme
  - **Dark Mode**: Selected button shows white (#FFFFFF) bold text
  - **Light Mode**: Selected button shows black (#000000) bold text
  - **Result**: Perfect contrast in both themes with bold emphasis on the selected mode
  - **Applied to Both Components**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:326,329,351,354,556-585` - Updated toggle colors and removed Start Listening button
  - `src/components/AIVoiceInputBottomSheet.tsx:296,303,325,332` - Updated toggle colors to be theme-adaptive

### AI Voice Input Toggle Button Bold Black Text
- **Selected Mode Now Bold and Black**: Active toggle button text is now black and bold for better readability
  - **Change**: Selected button text changed from white (#FFFFFF) to black (#000000)
  - **Font Weight**: Increased from 600 (semibold) to 700 (bold) for better emphasis
  - **Result**: Selected mode stands out more clearly against the light gray button background
  - **Applied to Both**:
    - AIVoiceInputScreen (full screen navigation version)
    - AIVoiceInputBottomSheet (bottom sheet modal version)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:326,329,331,351,354,356` - Changed active text/icon to black and bold
  - `src/components/AIVoiceInputBottomSheet.tsx:296,302,303,325,331,332` - Changed active text/icon to black and bold

### AI Voice Input Toggle Text Contrast Fix
- **Fixed Toggle Button Text Visibility**: Voice and Text toggle buttons now have proper contrast in both light and dark modes
  - **Issue**: Inactive button text was using `textPrimary` color which appeared white-on-white in light mode, making it unreadable
  - **Solution**: Changed inactive state to use `inactiveIconColor` for better visibility
    - Light mode: `rgba(60, 60, 67, 0.4)` - gray with transparency
    - Dark mode: `rgba(255, 255, 255, 0.4)` - white with transparency
  - **Result**: Both Voice and Text labels are now clearly readable in all states and both themes
  - **Consistency**: Icon and text colors now match in both active and inactive states
  - **Fixed in Both Components**:
    - AIVoiceInputBottomSheet (bottom sheet modal version)
    - AIVoiceInputScreen (full screen navigation version)
- **Files Modified**:
  - `src/components/AIVoiceInputBottomSheet.tsx:303,332` - Updated inactive text color
  - `src/screens/AIVoiceInputScreen.tsx:329,354` - Updated inactive text and icon colors

### Profile Screen UI Improvements
- **Added Profile Header**: Profile screen now has a large "Profile" heading matching the style of Projects and Create tabs
  - **Typography**: 34pt bold text with -0.5 letter spacing, SF Pro Display style
  - **Positioning**: Placed at the top of the screen in the ScrollView, providing consistent navigation feel
- **Dynamic Camera/Edit Icon**: Icon on profile picture now changes based on whether user has uploaded a photo
  - **Logic**: Shows Edit icon when `profilePictureUri` exists, Camera icon when no picture is set
  - **Design**: Maintains iOS blue (#007AFF) background with white icon
  - **Purpose**: Provides clearer visual feedback - "edit" for existing photo, "add" (camera) for new photo
- **Files Modified**:
  - `src/screens/ProfileScreen.tsx:4` - Added Edit icon import from lucide-react-native
  - `src/screens/ProfileScreen.tsx:147-170` - Added large "Profile" heading with iOS typography
  - `src/screens/ProfileScreen.tsx:193-212` - Changed icon to conditionally render Edit icon when profile picture exists, Camera icon otherwise

### CreateScreen AI Magic Writer Navigation Fix
- **Fixed AI Magic Writer**: CreateScreen now navigates to the new AIVoiceInput screen instead of old bottom sheet
  - **Issue**: CreateScreen was still using deprecated `AIVoiceInputBottomSheet` component
  - **Solution**: Updated to use React Navigation to navigate to AIVoiceInput screen (same as ProjectDetail and NewScript screens)
  - **Result**: AI Magic Writer now has the same iOS 26 liquid glass design across all entry points
  - **Consistency**: All AI Writer buttons now lead to the same beautiful full-screen experience
- **Files Modified**:
  - `src/screens/CreateScreen.tsx:1-11,30-70,191-192` - Removed bottom sheet import and refs, updated AI Magic Writer button to navigate to AIVoiceInput screen

### AI Voice Input Visibility & iOS Button Improvements
- **Fixed Segmented Control Visibility**: Resolved white-on-white text issue in Voice/Text toggle
  - **Issue**: In light mode, inactive button text was white on white background, making it unreadable
  - **Solution Applied**:
    - Changed inactive text/icon color from `inactiveIconColor` to `textPrimary` for full contrast
    - Added shadow to segmented control container (offset: 0,2; opacity: 0.15 light/0.4 dark; radius: 8)
    - Increased border width from 0.5 to 1px with stronger border color
    - Increased padding from p-1 to p-1.5 for better definition
  - **Result**: Both buttons are now clearly readable in all states and themes
- **iOS-Style Record Button**: Redesigned record button with native iOS look
  - **Size**: Increased from 180x180 to 200x200 for better tap target
  - **Colors**:
    - Recording: iOS red (#FF3B30) instead of generic red (#EF4444)
    - Ready: iOS blue (#007AFF)
    - Transcribing: iOS gray (rgba(142, 142, 147, 0.5))
  - **Shadow**: Dynamic shadow color matches button state (red/blue), larger shadow (offset: 0,12; radius: 20)
  - **Stop Icon**: White rounded square (24x24, radius: 6) when recording
  - **Typography**: SF Pro style (17pt, -0.4 letter spacing, weight 600)
  - **Interaction**: Smooth opacity transition (0.85 when pressed)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:291-365,419-487` - Fixed segmented control contrast and shadow, redesigned record button with iOS colors and styling

### AI Voice Input iOS 26 Liquid Glass Redesign
- **Complete UI Overhaul**: Transformed AI Voice Input screen with iOS 26 liquid glass aesthetics
  - **Frosted Glass Components**: All UI elements now use `BlurView` with translucent, frosted glass effects
    - Close button: Circular frosted glass (44x44) with subtle border
    - Segmented control: Native iOS-style glass container with smooth toggle animation
    - Intensity varies by theme: 80/60 (dark/light) for close button, 70/50 for segmented control
  - **Apple Typography**: Updated to SF Pro Display style
    - Title: 34pt, -0.5 letter spacing, font weight 700
    - Buttons: 17pt, -0.4 letter spacing, font weight 600
    - Segmented control: 15pt, -0.2 letter spacing, font weight 600
  - **Color Palette**:
    - Background: Pure black (#000000) or iOS gray (#F2F2F7)
    - Glass tints: rgba(28, 28, 30, 0.7) dark / rgba(255, 255, 255, 0.7) light
    - iOS Blue: #007AFF for active states
    - Subtle borders: rgba(255, 255, 255, 0.1) / rgba(0, 0, 0, 0.1)
  - **Enhanced Interactions**:
    - Haptic feedback on all button presses
    - Smooth opacity transitions (pressed state: 0.8 or 0.6)
    - Refined shadows with larger radius (8-16px) for depth
  - **Native Feel**:
    - Borderless icons with increased stroke width (2.5)
    - Rounded corners (14-22px radius) matching iOS standards
    - Consistent 4-6px gaps between elements
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:1-5,33-45,239-355,474-537` - Added BlurView import, updated color scheme, redesigned all UI components with liquid glass

### AI Script Loading Screen Bottom Padding Fix
- **Fixed Robot Logo Overlap**: Robot logo at the bottom of the script generation screen no longer overlaps the bottom navigation bar
  - **Issue**: Robot emoji was positioned too close to the bottom, overlapping the navigation bar
  - **Before**: Bottom padding was `insets.bottom + 24` (not enough space)
  - **After**: Bottom padding increased to `insets.bottom + 100` to accommodate the ~80-90px tall tab bar
  - **Result**: Robot logo now sits comfortably above the navigation bar with proper spacing
- **Files Modified**:
  - `src/screens/AIScriptLoadingScreen.tsx:302` - Increased bottom padding from 24 to 100

### AI Voice Input Full Screen Navigation
- **Replaced Bottom Sheet with Full Screen Navigation**: AI Voice Input now opens as a full-screen navigation screen instead of a bottom sheet modal
  - **Before**: Used @gorhom/bottom-sheet component that didn't fully cover the screen
  - **After**: Uses React Navigation to navigate to AIVoiceInput screen for true full-screen experience
  - **Bottom Tab Bar Hidden**: Tab bar automatically hides when AI Voice Input screen is active
    - Uses `useFocusEffect` hook for reliable tab bar hiding when screen comes into focus
    - Tab bar set to `display: 'none'` when screen is active
  - **Restored on Exit**: Tab bar reappears when you close the AI Voice Input screen
  - **Benefits**:
    - True full-screen experience with no gaps
    - Better keyboard handling
    - Smoother animations
    - More reliable tab bar hiding with focus-based approach
- **Fixed Toggle Button Visibility**: Voice/Text toggle buttons now have proper icon visibility
  - **Issue**: Inactive icons were white-on-white in light mode, making them invisible
  - **Solution**: Added `inactiveIconColor` (gray: #9CA3AF dark, #6B7280 light) for inactive state
  - **Result**: Both Voice and Text icons are always clearly visible regardless of which is selected
- **Triggered From**: AI Writer button in script views (ProjectDetailScreen, NewScriptScreen)
- **Files Modified**:
  - `src/screens/AIVoiceInputScreen.tsx:1-4,40,53-74,259,284` - Added useFocusEffect import, inactive icon color, focus-based tab bar hiding logic, updated toggle button colors
  - `src/screens/ProjectDetailScreen.tsx:1-8,76,306,361-363` - Removed bottom sheet, replaced with navigation
  - `src/screens/NewScriptScreen.tsx:1-10,23,258,377-380` - Removed bottom sheet, replaced with navigation

### AI Voice Input Full Screen Modal
- **Full Screen Bottom Sheet**: AI Voice Input modal now opens at 100% screen height for better user experience
  - **Before**: Modal opened at 95% height with small gap at top
  - **After**: Modal takes entire screen (100%) providing immersive, distraction-free experience
  - **Why**: When recording voice or typing ideas, full screen provides better focus and prevents accidental touches outside modal
  - **Triggered From**: AI Writer button in script views (ProjectDetailScreen, NewScriptScreen)
- **Files Modified**:
  - `src/components/AIVoiceInputBottomSheet.tsx:54-55` - Changed snap points from ["95%"] to ["100%"]

### Recording Screen UI/UX Improvements
- **Big Red Record Button**: Redesigned the record button to be larger and more prominent
  - **Before**: 64px white button with red circle inside and borders
  - **After**: 96px (w-24 h-24) solid red button with no borders
  - **Clean Design**: Removed all shadows and borders for a cleaner, more modern look
  - **Better Visibility**: Larger button makes it easier to hit during recording
- **Stop Button Implementation**: When recording, button transforms into a stop button
  - **Visual Change**: Red circle with white square icon inside
  - **Clear Indication**: White square clearly indicates "stop recording"
  - **Same Size**: Maintains 96px size for consistent tap target
- **Bottom Tab Bar Already Hidden**: Tab bar properly hides when entering record view
  - All parent screens (TakesScreen, NewScriptScreen, ProjectDetailScreen) have proper tab bar hiding logic
  - Uses `navigation.getParent()?.setOptions({ tabBarStyle: { display: 'none' } })`
  - Tab bar restores when exiting recording mode
- **Files Modified**:
  - `src/screens/TeleprompterScreen.tsx:667-710` - Updated record button size, removed borders, implemented conditional stop button

### Recording Screen Bottom Controls Positioning Fix (Latest)
- **Fixed Record Button Visibility**: The record button and all bottom controls are now fully visible without any overlapping
  - **Issue**: Bottom navigation bar was overlapping the record button in recording mode
  - **Solution Applied**:
    - Adjusted bottom padding of control overlay from no padding to `insets.bottom + 20`
    - Changed spacing between control buttons from `mb-8` to `mb-6` (24px to 16px)
    - Changed bottom padding of record button row from `mb-6` to `pb-4` (24px to 16px)
    - Reduced slider control bottom position from `insets.bottom + 240` to `insets.bottom + 200`
  - **Bottom Tab Bar Hiding**: Tab bar was already properly hidden when TeleprompterScreen is active
    - All parent screens (TakesScreen, NewScriptScreen, ProjectDetailScreen) already have proper useEffect hooks
    - Tab bar hides with `display: 'none'` when `showTeleprompter` is true
    - Tab bar restores with proper background color when exiting recording mode
  - **Result**: Clean, professional recording experience with all controls visible and accessible
  - **Files Modified**:
    - `src/screens/TeleprompterScreen.tsx:511,573,576,636,668` - Adjusted bottom controls positioning and spacing
    - `App.tsx:35-66` - Added navigation prop to PrompterTab for tab bar hiding

### AI Voice Input Bottom Sheet Improvements
- **Full Height Modal by Default**: Bottom sheet now opens to 95% height (full screen) instead of 50%
  - **Before**: Modal opened to half screen requiring manual expansion
  - **After**: Modal opens fully expanded for better user experience
  - **Change**: Simplified snap points from `["50%", "75%", "95%"]` to just `["95%"]`
- **Fixed Icon Visibility**: Voice and Text toggle icons now properly visible in both light and dark modes
  - **Issue**: Icons were using `textPrimary` color which made them white-on-white in light mode
  - **Solution**: Added `inactiveIconColor` variable that uses gray (#6B7280 light, #9CA3AF dark)
  - **Result**: Inactive toggle icons are now clearly visible with proper contrast in all themes
- **Files Modified**:
  - `src/components/AIVoiceInputBottomSheet.tsx:47,54,296,325` - Updated snap points and icon colors

### Fixed Bottom Navigation Bar Visibility in Record Screen
- **Fixed Tab Bar Hiding**: The bottom navigation bar now properly hides when entering the teleprompter/record screen
  - **Issue**: Tab bar was visible during recording, overlapping with controls
  - **Root Cause**: Style conflict between dynamic `display: none` and memoized `backgroundColor` in App.tsx
  - **Solution**: Updated all three parent screens to properly set `display: none` when recording
  - **Screens Fixed**:
    - `src/screens/NewScriptScreen.tsx:31-52` - Updated tab bar hiding logic with proper style management
    - `src/screens/ProjectDetailScreen.tsx:38-59` - Updated tab bar hiding logic with proper style management
    - `src/screens/TakesScreen.tsx:49-70` - Updated tab bar hiding logic with proper style management
  - **Result**: Full-screen immersive recording experience without bottom navigation bar
  - **Theme Support**: Tab bar background color properly restored based on light/dark mode when exiting record screen

### VideoPlayback Screen Added
- **Fixed Navigation Error**: Created missing `VideoPlayback` screen and registered it in the navigation stack
  - **Error Fixed**: Resolved "The action 'REPLACE' with payload... was not handled by any navigator" error
  - **New Screen Created**: `src/screens/VideoPlaybackScreen.tsx` with full video playback functionality
  - **Video Player Features**:
    - Full-screen video display with Expo AV's Video component
    - Play/Pause controls with large center button
    - Replay button to restart the video
    - Save to library button with media library integration
    - Loading indicator during video load
    - Close button to navigate back
    - Theme-aware styling (light/dark mode)
  - **Navigation Integration**: Registered `VideoPlayback` screen in `ProjectsStack` navigator
  - **Automatic Playback**: Video automatically plays when screen loads
  - **Complete Flow**: AI Video Generation → VideoPlayback with both video and audio URIs
  - **Files Created**:
    - `src/screens/VideoPlaybackScreen.tsx` - Full video playback screen
  - **Files Modified**:
    - `App.tsx:25,72` - Added VideoPlaybackScreen import and navigation registration
    - `src/screens/AIVideoGenerationScreen.tsx:56` - Now properly navigates to registered screen

### TeleprompterScreen iOS 26 Glass Buttons & Tab Bar Fix
- **Native SwiftUI Glass Buttons**: All buttons in TeleprompterScreen now use iOS 26 glass-style SwiftUI buttons
  - **Top Header Buttons**:
    - Close (X) button: `variant="glass"` with `systemImage="xmark"`
    - Settings button: `variant="glass"` with `systemImage="gearshape"`
  - **Five Control Buttons** (when not recording):
    - Resize: `systemImage="arrow.up.left.and.arrow.down.right"`
    - Font size: `systemImage="textformat.size"`
    - Speed: `systemImage="gauge"`
    - Start point: `systemImage="play.circle"`
    - Effects: `systemImage="sparkles"`
  - **Speed Control Buttons** (during recording):
    - Decrease/Increase speed: `variant="glassProminent"` with minus/plus icons
  - **Camera Flip Button**: `systemImage="arrow.triangle.2.circlepath.camera"`
  - **Edit Button**: `variant="glass"` with `systemImage="pencil"`

- **Tab Bar Visibility Fix**: Bottom navigation bar now properly hides during recording
  - Added `useEffect` hooks in parent screens (ProjectDetailScreen, NewScriptScreen, TakesScreen)
  - Uses `navigation.getParent()?.setOptions()` to dynamically hide/show tab bar
  - Tab bar hidden when `showTeleprompter` is true
  - Tab bar restored on component unmount or when recording ends

- **Removed Lucide Icons**: Cleaned up unused icon imports from lucide-react-native
  - All icons now use SF Symbols via SwiftUI systemImage prop
  - Consistent native iOS look across all teleprompter controls

- **Benefits**:
  - Authentic iOS 26 aesthetic with glass morphism effects
  - Native performance and animations
  - Automatic theme adaptation
  - Proper haptic feedback
  - Immersive full-screen recording experience

- **Files Modified**:
  - `src/screens/TeleprompterScreen.tsx:6,13,386-407,483-495,578-641,643-676,705-717` - Replaced all Pressable buttons with SwiftUI glass buttons
  - `src/screens/ProjectDetailScreen.tsx:34-45,129-152` - Added tab bar hiding logic
  - `src/screens/NewScriptScreen.tsx:87-110` - Added tab bar hiding logic
  - `src/screens/TakesScreen.tsx:75-98` - Added tab bar hiding logic

### Fixed Tab Bar Theme Switching Issue
- **Tab Bar Reactivity Fix**: Resolved issue where the tab bar would sometimes stay in dark mode when switching to light mode
  - **Root Cause**: Native tab bar wasn't properly responding to theme changes during navigation
  - **Solution**: Added theme key state that increments on every theme change
  - **NavigationContainer Key**: Added key prop to NavigationContainer to force remount on theme change
  - **Memoized Styles**: Wrapped theme and tabBarStyle in React.useMemo for proper reactivity
  - **State Management**: Theme key state triggers complete navigation tree rebuild when theme changes

- **Technical Implementation**:
  - Added `themeKey` state variable that increments on theme changes
  - Moved key from Tab.Navigator to NavigationContainer for better remounting behavior
  - Memoized theme object and tabBarStyle to prevent unnecessary recreations
  - useEffect updates themeKey whenever colorScheme or systemColorScheme changes

- **Result**:
  - Tab bar now consistently updates when switching between light and dark modes
  - No more stuck dark tab bar in light mode
  - Smooth theme transitions across all screens and navigation components

- **Files Modified**:
  - `App.tsx:111,114-124,130-146,152` - Added themeKey state, memoized theme/tabBarStyle, moved key to NavigationContainer

### Native SwiftUI Buttons in Create Screen
- **Expo UI Swift UI Integration**: Replaced custom React Native buttons with native SwiftUI buttons in the Create screen
  - **@expo/ui Package**: Installed and configured Expo's SwiftUI primitives library
  - **Native Button Components**: All action buttons now use `Button` from `@expo/ui/swift-ui`
  - **Button Variants**: Using `borderedProminent` variant for prominent iOS-style buttons
  - **Control Size**: Set to `large` for better tap targets and visibility
  - **SwiftUI Layout**: Buttons wrapped in `Host` containers with `HStack` and `VStack` for proper layout

- **Button Features**:
  - **Native iOS Look**: Buttons follow iOS design guidelines automatically
  - **System Integration**: Proper iOS button states (pressed, disabled, hover)
  - **Theme Adaptive**: Automatically adapts to system light/dark mode
  - **Haptic Feedback**: Maintains haptic feedback on all button presses
  - **Icon Support**: Custom Lucide icons displayed alongside text

- **Technical Implementation**:
  - **SwiftUI Components Used**:
    - `Host`: Container for SwiftUI views
    - `Button`: Native SwiftUI button with onPress callback
    - `HStack`/`VStack`: Horizontal and vertical stack layouts
    - `Text`: SwiftUI text component
  - **Button Props**:
    - `onPress`: Callback function for button press
    - `variant`: "borderedProminent" for prominent style
    - `controlSize`: "large" for bigger touch targets
    - `children`: React nodes for button content

- **Files Modified**:
  - `src/screens/CreateScreen.tsx:1-11,138-172` - Replaced LinearGradient/Pressable buttons with SwiftUI Button components
  - `package.json:15` - Added @expo/ui@^0.2.0-beta.7 dependency

### AI Voice Input Bottom Sheet Modal
- **Native Bottom Sheet Implementation**: Replaced the sliding screen navigation with a modern bottom sheet modal for AI Voice Input
  - **@gorhom/bottom-sheet Integration**: Uses the industry-standard bottom sheet library
  - **Multiple Snap Points**: Sheet can be expanded to 50%, 75%, or 95% of screen height
  - **Pan Down to Close**: Native iOS gesture to dismiss by swiping down
  - **Backdrop**: Semi-transparent backdrop with touch-to-dismiss functionality
  - **Smooth Animations**: Fluid iOS-style animations for opening and closing

- **Bottom Sheet Features**:
  - **Voice & Text Modes**: Toggle between voice recording and text input
  - **Large Circular Record Button**: "Tap to Start" interface with animated ripples during recording
  - **Live Transcription**: Audio automatically transcribed using OpenAI Whisper
  - **Text Input Option**: Alternative input method with multiline text field
  - **Theme Adaptive**: Adapts to both light and dark modes
  - **Close Button**: X button in top-right corner to dismiss the sheet
  - **Handle Indicator**: Visual drag handle at the top of the sheet

- **Integration Points**:
  - **Create Screen**: AI Magic Writer button opens bottom sheet
  - **New Script Screen**: AI Writer button opens bottom sheet
  - **Project Detail Screen**: AI Writer button opens bottom sheet
  - All screens navigate to AIScriptLoading after input completion

- **Technical Implementation**:
  - **Component**: New `AIVoiceInputBottomSheet.tsx` component in `/src/components/`
  - **Provider**: Added `BottomSheetModalProvider` wrapper in App.tsx
  - **Refs**: Using `forwardRef` and `useImperativeHandle` for parent control
  - **Methods**: `open()` and `close()` methods exposed via ref

- **Files Created**:
  - `src/components/AIVoiceInputBottomSheet.tsx` - Bottom sheet component with voice/text input

- **Files Modified**:
  - `App.tsx:8,140,180` - Added BottomSheetModalProvider wrapper
  - `src/screens/CreateScreen.tsx:1,11,17,32-50,81-84,203-207` - Integrated bottom sheet
  - `src/screens/NewScriptScreen.tsx:1,5,10,25,125-132,269-272,390-393` - Integrated bottom sheet
  - `src/screens/ProjectDetailScreen.tsx:9,54,157-164,292-295,349-352` - Integrated bottom sheet

### Dark Mode Toggle with Full App Theme Adaptation
- **Manual Dark Mode Control**: Added a Settings section in the Profile screen with a toggle to manually control dark/light mode
  - **Settings Section**: New beautifully designed settings section with moon/sun icon indicators
  - **Toggle Switch**: Native iOS Switch component for easy theme switching
  - **Three Modes**:
    - **Following system settings** (Default): Automatically follows your iOS system appearance
    - **Always dark**: Forces dark mode regardless of system settings
    - **Always light**: Forces light mode regardless of system settings
  - **Live Status Display**: Shows current mode status below the Dark Mode label
  - **Haptic Feedback**: Light haptic feedback when toggling the switch
  - **Persistent Storage**: Theme preference saved in Zustand preferences store with AsyncStorage

- **Complete App-Wide Theme Adaptation**: Every screen in the app now properly adapts to both light and dark modes
  - **18 Screens Updated**: All screens now use `effectiveColorScheme` from preferences store
  - **Dynamic Color System**: Each screen has theme-aware color variables for:
    - Backgrounds (main, cards, inputs, modals)
    - Text colors (primary, secondary, tertiary, placeholders)
    - Borders and separators
    - Buttons and interactive elements
    - Icons and overlays
  - **Proper Contrast**: All text maintains proper contrast ratios in both modes for readability
  - **Preserved Accents**: Blue (#007AFF, #3B82F6) accent colors work beautifully in both themes

- **Screens with Full Theme Support**:
  - Profile, Projects, Create (already had theme support)
  - AIVoiceInput, AIScriptLoading, AIWriterSelection, AIVideo
  - NewScript, ProjectDetail, Takes, TakeDetail
  - Teleprompter, TeleprompterSettings
  - Input, Recordings, Library

- **Intelligent Theming**:
  - Tab bar adapts color based on theme
  - Status bar style updates (light/dark)
  - Navigation headers and borders adapt
  - Modal overlays and dialogs themed properly
  - TeleprompterScreen keeps black background for camera context but adapts all UI elements

- **Files Modified**:
  - `src/screens/ProfileScreen.tsx:1-4,17-23,139-145,256-314` - Added Switch import, theme store access, dark mode toggle UI
  - All 18 screen files - Added theme support with `usePreferencesStore` and dynamic color variables
  - Theme system works seamlessly with existing `App.tsx` theme detection

### Profile Picture Upload Feature
- **Add Profile Picture**: Users can now add a custom profile picture in the Profile screen
  - **Tap to Change**: Simply tap on the profile avatar to open photo options
  - **Camera Icon Indicator**: Small blue camera icon on the avatar indicates it's tappable
  - **Three Options**:
    - **Take Photo**: Launch camera to take a new photo
    - **Choose from Library**: Select existing photo from device
    - **Remove Photo**: Delete current profile picture (shows when picture is set)
  - **Auto Cropping**: Built-in 1:1 aspect ratio cropping for perfect circular display
  - **Persistent Storage**: Profile picture saved in Zustand preferences store with AsyncStorage
  - **Smooth UX**: Haptic feedback on selection and photo operations
  - **Permission Handling**: Automatic permission requests for camera and photo library
  - **Theme Adaptive**: Action sheet follows system dark/light mode
  - **Files Modified**:
    - `src/state/preferences.ts:13,18,28,33,42` - Added profilePictureUri state and setProfilePicture method
    - `src/screens/ProfileScreen.tsx:1-193` - Added image picker, camera overlay, and profile picture display

### Automatic System Theme Adaptation
- **Follows iOS System Appearance**: The app now automatically adapts to your iOS device's light or dark mode setting
  - **System Detection**: Uses React Native's `useColorScheme()` hook to detect current iOS appearance
  - **Automatic Switching**: When you change your iOS system appearance in Settings, the app immediately updates
  - **Smart Defaults**: App defaults to "auto" mode, following your system preference
  - **Dynamic Colors**: All screens adapt their colors based on the effective theme:
    - **Dark Mode**: Black backgrounds (#000000), white text, subtle glass effects
    - **Light Mode**: White backgrounds (#FFFFFF), black text, inverted glass effects
  - **Smooth Transitions**: Tab bar and status bar automatically adjust to match the theme
  - **Theme State Management**: Uses Zustand store to track both user preference and effective theme
  - **Files Modified**:
    - `src/state/preferences.ts:6,12,17,24,29` - Added "auto" color scheme option and effectiveColorScheme tracking
    - `App.tsx:1,8,27,102-181` - Added system theme detection with useColorScheme and dynamic theming
    - `src/screens/ProfileScreen.tsx:7,16-18,50-55` - Added dynamic theme colors
    - `src/screens/ProjectsScreen.tsx:7,22-40` - Added dynamic theme colors
    - `src/screens/CreateScreen.tsx:10,17-28` - Added dynamic theme colors

### Complete Dark Theme & Liquid Glass Bottom Navbar Rebuild
- **Single Consistent Theme**: The app previously featured a single, consistent liquid glass dark theme throughout
  - **Note**: Now superseded by automatic system theme adaptation
  - **Liquid Glass Design**: Maintained in both light and dark modes

- **Rebuilt Bottom Navigation Bar**: Complete rebuild using native iOS bottom tabs with liquid glass blur effect
  - **Native Translucent Tabs**: Uses `@bottom-tabs/react-navigation` for authentic iOS experience
  - **Liquid Glass Effect**: Frosted glass blur with dark semi-transparent background
    - `translucent={true}`: Enables native iOS blur effect
    - `tabBarStyle={{ backgroundColor: "rgba(0, 0, 0, 0.8)" }}`: Dark tint with 80% opacity for glass effect
  - **Transparent Scroll Edge**: Maintains transparency when content scrolls (`scrollEdgeAppearance="transparent"`)
  - **Native Haptics**: Tactile feedback on tab switches (`hapticFeedbackEnabled={true}`)
  - **SF Symbols Icons**: Native iOS icons for each tab
    - Projects: "square.grid.2x2"
    - Create: "plus.circle.fill"
    - Profile: "person.circle"
  - **iOS Colors**:
    - Active tab: #007AFF (iOS blue)
    - Inactive tab: #8E8E93 (iOS gray)

- **Dark Theme Color Palette** (used consistently across all screens):
  - Primary background: `#000000` (pure black)
  - Secondary background: `#1C1C1E` (dark gray)
  - Tertiary background: `#334155` (slate)
  - Text primary: `#FFFFFF` (white)
  - Text secondary: `rgba(255, 255, 255, 0.6)` or `#CBD5E1`
  - Accent/Interactive: `#007AFF` (iOS blue)
  - Card overlays: `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.1)`

- **Files Modified**:
  - `App.tsx:1-156` - Removed all theme switching logic, rebuilt with clean dark theme and liquid glass bottom tabs
  - `App.tsx:124-126` - Added `tabBarStyle` with `backgroundColor: "rgba(0, 0, 0, 0.8)"` for liquid glass effect
  - `src/screens/AIVoiceInputScreen.tsx` - Fixed to dark theme only, updated accent color to #007AFF
  - `src/screens/ProfileScreen.tsx` - Removed Dark Mode toggle UI completely, fixed to dark theme
  - `src/screens/ProjectDetailScreen.tsx` - Fixed to dark theme, updated colors
  - `src/screens/NewScriptScreen.tsx` - Fixed to dark theme, updated colors
  - `src/screens/TakesScreen.tsx` - Fixed to dark theme, updated colors
  - `src/screens/CreateScreen.tsx` - Fixed to dark theme, updated colors
  - `src/screens/ProjectsScreen.tsx` - Fixed to dark theme, updated colors
  - `src/components/TeleprompterDisplay.tsx` - Fixed to dark theme with gradient

### AI Voice Input with Text Option
- **Dual Input Modes**: The AI Voice Input screen now supports both voice recording AND text input
  - **Mode Toggle**: Beautiful toggle buttons at the top to switch between Voice and Text modes
    - Voice button: Mic icon + "Voice" label
    - Text button: Keyboard icon + "Text" label
    - Active mode highlighted in blue (#3B82F6)
    - Haptic feedback on toggle
  - **Voice Mode**:
    - Smaller, more compact circular record button (180px instead of 240px)
    - Ripple effects during recording
    - "Tap to Start" / "Tap to Stop" / "Transcribing..." states
    - "Start Listening" button at bottom when not recording
  - **Text Mode**:
    - Large multiline text input field
    - Placeholder: "Describe your video idea..."
    - Helper text below: "Describe your idea in a few words or sentences"
    - Auto-focus when switching to text mode
    - "Generate Script" button at bottom (disabled when empty, blue when ready)
  - **Responsive Layout**:
    - Removed robot emoji to make room for new features
    - Smaller title text (32px instead of 36px)
    - KeyboardAvoidingView for proper keyboard handling
    - ScrollView to ensure all content is accessible
    - Works perfectly in both light and dark modes
  - **Better UX**:
    - Users can choose their preferred input method
    - Text input is faster for those who know what they want
    - Voice input is better for brainstorming
    - Both modes navigate to the same AI script generation screen
  - **Files Modified**:
    - `src/screens/AIVoiceInputScreen.tsx:1-453` - Complete redesign with mode toggle and text input

### AI Voice Input Button Position Fix
- **Fixed Start Listening Button Overlap**: The "Start Listening" button no longer overlaps with the bottom navigation bar
  - **Before**: Button bottom padding was `insets.bottom + 24`, causing overlap with tab bar
  - **After**: Button bottom padding increased to `insets.bottom + 100`
  - **Result**: Button sits comfortably above the tab bar with proper spacing
  - **Consistent with App**: Matches the same padding strategy used for other screens (Takes, Profile)
  - **Files Modified**:
    - `src/screens/AIVoiceInputScreen.tsx:318` - Increased bottom padding from 24 to 100

### Profile Stats Accuracy & Upgrade Button
- **Real Data Verification**: Profile stats are now accurately pulling from the library store
  - **Videos Count**: Displays actual number of recorded takes (e.g., "1" if you have 1 recording)
  - **Scripts Count**: Shows exact number of scripts in your library
  - **Total Time**: Calculates real total recording time from all takes
  - **Live Updates**: Stats refresh automatically when you record, create, or delete content
  - The code uses `useMemo` to efficiently recalculate only when data changes

- **Upgrade Plan Button**: Added a prominent Upgrade to Pro button at the bottom of the profile
  - **Blue Button**: Eye-catching blue (#007AFF) button with crown icon
  - **Clear CTA**: "Upgrade to Pro - Unlock all premium features"
  - **Premium Feel**: White crown icon with semi-transparent background
  - **Haptic Feedback**: Light haptic feedback on press
  - **Ready for Integration**: Button logs to console, ready to connect to payment flow
  - **Proper Spacing**: Added bottom padding to account for tab bar

- **Files Modified**:
  - `src/screens/ProfileScreen.tsx:1-4,250-300` - Added Pressable import, Crown icon, and Upgrade Plan button

### AI Writer Direct to Voice Recording & Light Mode
- **Streamlined AI Writer Flow**: Clicking AI Writer now goes directly to voice recording, skipping the script type selection screen
  - **Before**: Script View → AI Writer → Script Type Selection → Voice Recording → Loading → Generated Script
  - **After**: Script View → AI Writer → Voice Recording → Loading → Generated Script
  - **Faster Workflow**: One less screen to navigate through
  - **Better UX**: Users can immediately start recording their idea
  - **Navigation Changes**:
    - NewScriptScreen: AI Writer button now navigates to AIVoiceInput instead of AIWriterSelection
    - ProjectDetailScreen: AI Writer button now navigates to AIVoiceInput instead of console.log
- **AI Voice Input Light Mode**: The voice recording screen now adapts to both light and dark modes
  - **Theme Colors**:
    - Light mode: Light blue-gray background (#F0F4F8), dark text (#1E293B)
    - Dark mode: Dark blue background (#2C3E5A), white text
    - Close button adapts to theme
    - Robot background adapts to theme
  - **Consistent Experience**: Matches the rest of the app's theming
  - **Dynamic Ripples**: Ripple effects adapt their opacity based on theme
- **Files Modified**:
  - `src/screens/NewScriptScreen.tsx:245` - Changed navigation from AIWriterSelection to AIVoiceInput
  - `src/screens/ProjectDetailScreen.tsx:267` - Changed navigation from console.log to AIVoiceInput
  - `src/screens/AIVoiceInputScreen.tsx:1-8,15-31,186-337` - Added theme support and light mode colors

### Profile Stats Now Show Real Data
- **Accurate Profile Statistics**: Profile screen now displays real data from your library instead of hardcoded values
  - **Videos Count**: Shows actual number of recorded takes from the recordings store
  - **Scripts Count**: Shows actual number of scripts in your library
  - **Total Time**: Calculates and displays real total recording time
    - Sums up all recording durations from your takes
    - Formats time nicely: "5h 23m", "1h", "45m", or "0m" if no recordings
    - Shows hours and minutes when both are present
  - **Real-Time Updates**: Stats update automatically when you:
    - Record new videos
    - Create new scripts
    - Delete recordings or scripts
  - **Efficient Calculation**: Uses `useMemo` to only recalculate when data changes
  - **Files Modified**:
    - `src/screens/ProfileScreen.tsx:1-7,9-55,98-138` - Added library store integration and real stats calculation

### Takes Screen Light Mode & Button Position Fix
- **Light Mode Support for Takes Screen**: The takes/recordings screen now properly adapts to both light and dark modes
  - **Theme Colors**:
    - Light mode: Light gray background (#F1F5F9), light headers (#E2E8F0)
    - Dark mode: Slate background (#475569), dark headers (#475569)
    - Text adapts: Dark slate in light mode, white in dark mode
    - Headers and borders adjust for both themes
  - **Adaptive Components**:
    - Header with back button and title adapts to theme
    - "Script" link button stays blue in both modes
    - Take titles and text adapt to theme colors
    - Modal backgrounds and inputs adapt to theme
    - Card overlays remain semi-transparent black for video readability
  - **Modal Styling**:
    - Rename modal background adapts to theme
    - Input fields change colors based on theme
    - Border colors adjust for better contrast

- **Fixed Floating Record Button Position**: The blue record button no longer overlaps the bottom navigation bar
  - Changed button position from `bottom: insets.bottom + 32` to `bottom: insets.bottom + 100`
  - Increased ScrollView padding from 120 to `insets.bottom + 140` to prevent content from being hidden
  - Button now floats properly above the navigation bar with adequate spacing
  - Users can always see and access the record button without it being cut off

- **Files Modified**:
  - `src/screens/TakesScreen.tsx:27-40,122-127,163-385` - Added theme colors, light mode support, and fixed button position

### Profile Screen Redesign & Theme Switch Improvements
- **Complete Profile Screen Redesign**: Built a proper teleprompter app profile view with stats and clean settings
  - **Profile Section**:
    - Large circular avatar with blue accent
    - User name displayed prominently (Bryan El Alami)
    - Pro Member badge
  - **Stats Cards**:
    - Three stat cards showing: Videos (12), Scripts (8), and Total Time (5.2h)
    - Color-coded icons: Blue for videos, Green for scripts, Orange for time
    - Clean card layout with proper spacing
  - **Settings Section**:
    - Native iOS-style Switch for Dark Mode toggle
    - Removed custom segmented control buttons
    - Removed background style option (unnecessary for teleprompter)
    - Removed reduce motion setting (simplified)
    - Clean, minimal settings design
  - **Account Section**:
    - Email display (bryan@vibecode.com)
    - Subscription status (Pro Plan - Active)
    - App version (1.0.0)
    - Organized with separators between items
  - **Theme Adaptation**:
    - Light mode: Light gray background (#F5F5F7), white cards
    - Dark mode: Black background (#000000), dark gray cards (#1C1C1E)
    - Proper text color adaptation in both modes
    - No blur effects or animations - clean and simple
  - **Files Modified**:
    - `src/screens/ProfileScreen.tsx:1-218` - Complete redesign with native Switch and stats
    - `App.tsx:137-144` - Added key prop and tabBarStyle to fix flickering

- **Fixed Tab Bar Flickering**: Tab bar now stays consistently in the correct theme without flickering
  - Added `key={colorScheme}` to force tab navigator remount on theme change
  - Added explicit `tabBarStyle` with background color
  - Ensures smooth, instant theme switching

### Script View and Bottom Navigation Bar Light Mode Support
- **Complete Light Mode Adaptation**: All script screens and bottom navigation bar now properly adapt to light mode
  - **NewScriptScreen Light Mode**:
    - Background changes from dark slate (#334155) to light gray (#F1F5F9)
    - Header borders adapt: dark (#475569) in dark mode, light (#E2E8F0) in light mode
    - Text colors: light gray (#CBD5E1) in dark mode, dark slate (#334155) in light mode
    - Icons and buttons adapt to theme
    - Action bar background: black in dark mode, white in light mode
    - Modal backgrounds and borders fully theme-aware
  - **Bottom Navigation Bar Fix**:
    - Fixed issue where tab bar stayed dark in light mode
    - Updated NewScriptScreen, ProjectDetailScreen, and TakesScreen
    - All screens now properly set tab bar background color based on theme
    - Tab bar changes from black (#000000) to white (#FFFFFF) in light mode
    - Added `isDark` theme detection to all script-related screens
  - **Theme Integration**:
    - Added `usePreferencesStore` import to all script screens
    - Tab bar style dynamically updates when theme changes
    - Proper cleanup when components unmount
    - Dependency arrays include `isDark` to trigger re-renders
  - **Files Modified**:
    - `src/screens/NewScriptScreen.tsx:6,23-24,27-49,135-365` - Full light mode support
    - `src/screens/ProjectDetailScreen.tsx:7,26-27,104-126` - Tab bar theme fix
    - `src/screens/TakesScreen.tsx:9,26-27,52-74` - Tab bar theme fix

### Fixed Bottom Navigation Bar Light Mode
- **Tab Bar Theme Fix**: Bottom navigation bar now properly adapts to light mode without flickering
  - **Issue**: Tab bar was flickering between dark and light when touched in light mode
  - **Root Cause**: The `scrollEdgeAppearance` property was causing appearance changes on scroll/touch events
  - **Solution**: Removed conflicting properties and added key prop to force remount on theme change
  - **Changes**:
    - Added `key={colorScheme}` to Tab.Navigator to force remount when theme changes
    - Removed `scrollEdgeAppearance="opaque"` (was causing flickering)
    - Removed `translucent={false}` (not needed)
    - Kept `tabBarStyle={{ backgroundColor }}` with dynamic color
    - Simplified `tabBarInactiveTintColor` to static value
  - **Result**: Tab bar stays consistently light in light mode and dark in dark mode
  - No more flickering or switching when touching the tab bar
  - **Files Modified**:
    - `App.tsx:137-143` - Simplified Tab.Navigator configuration with key prop

### Header Alignment and Create Screen Cleanup (Latest)
- **Perfect Header Alignment**: Fixed the Projects heading to be perfectly centered like other screens
  - **Before**: Projects heading used flex-row with spacers, causing slight positioning offset
  - **After**: Projects heading now uses `text-center` with absolutely positioned icons on the right
  - **Result**: "Projects" heading stays in exactly the same position as "Create" and "Profile" when switching tabs
  - No more visual "jump" when navigating between tabs
- **Removed X Button from Create Screen**: Cleaned up the Create screen to match tab navigation pattern
  - **Removed**: Close (X) button that was overlaid on top-right corner
  - **Reason**: Create is a tab view, not a modal or popup - close buttons are inappropriate for tab views
  - **Result**: Cleaner, more consistent navigation experience
  - Users navigate away from Create by tapping other tabs (natural tab behavior)
- **Files Modified**:
  - `src/screens/ProjectsScreen.tsx:145-168` - Changed header layout to centered text with absolute positioned icons
  - `src/screens/CreateScreen.tsx:1-110` - Removed X button component and cleaned up imports

### Refined Header Typography
- **Smaller, More Elegant Headers**: Updated all screen headers to use a more subtle, refined typography style
  - **Font Size**: Changed from `4xl` (40px) back to `xl` (20px) for all headers
  - **Font Weight**: Changed from `font-bold` to `font-semibold` for a lighter, more elegant look
  - **Removed Letter Spacing**: Removed the tight `-0.8` letter spacing for better readability
  - **Consistent Across All Screens**:
    - Projects screen header
    - Create screen header (with subtitle)
    - Profile screen header (already had correct style)
  - **Visual Result**: Headers are now more subtle and don't dominate the screen
  - **Files Modified**:
    - `src/screens/ProjectsScreen.tsx:148-153` - Updated to xl font size with semibold weight
    - `src/screens/CreateScreen.tsx:91-96` - Updated to xl font size with semibold weight

### Unified Header Font Style
- **Consistent Typography Across Screens**: Applied the large, bold header style from Create screen to all main screens
  - **Create Screen**: Moved heading to fixed header bar (like Projects screen)
    - "Create" heading now in a BlurView header at the top
    - Subtitle "Choose how you want to start" stays in header area
    - Close button positioned over the header
    - Content starts below header with action buttons
  - **Projects Screen**: Updated to match Create screen typography
    - Changed from `fontSize: xl` with `font-semibold` to `fontSize: 4xl` with `font-bold`
    - Added `letterSpacing: -0.8` for tighter, more modern look
    - Same font style as Create screen heading
  - **Unified Design Language**:
    - All headers now use `fontSize: 4xl` (40px)
    - `font-bold` weight for emphasis
    - `letterSpacing: -0.8` for tight, modern spacing
    - Centered layout with icons on sides
    - BlurView background with glass effect
  - **Files Modified**:
    - `src/screens/CreateScreen.tsx:77-145` - Restructured with fixed header and proper spacing
    - `src/screens/ProjectsScreen.tsx:148-153` - Updated font size and weight to match Create screen

### Undo/Redo Functionality
- **Full Undo/Redo System for Script Editor**: Implemented comprehensive text editing history
  - **Automatic History Tracking**: Changes are automatically saved to history after 500ms of no typing
  - **Undo Button**: Click to restore previous text states (up to 50 states)
  - **Redo Button**: Click to restore undone changes
  - **Visual Feedback**:
    - Buttons turn blue (#3B82F6) when active/enabled
    - Buttons turn dark gray (#4B5563) when disabled
    - Text color changes to match button state
    - Haptic feedback on each undo/redo action
  - **Smart History Management**:
    - Groups changes into logical snapshots (not every keystroke)
    - Clears future history when new edits are made after undo
    - Limits history to 50 states to prevent memory issues
    - Doesn't create duplicate history entries
  - **Implementation Details**:
    - Uses React refs to track timing and prevent recursive updates
    - Debounces history saves to avoid performance issues
    - Properly handles undo/redo without triggering new history entries
  - **Files Modified**:
    - `src/screens/ProjectDetailScreen.tsx:1-98,177-205,236-244` - Added undo/redo system with full state management

### Fixed Floating Action Buttons Overlap
- **Adjusted Bottom Padding for Native Tab Bar**: Fixed floating action buttons overlapping the native bottom tab bar
  - Increased bottom padding from `insets.bottom + 20` to `insets.bottom + 100`
  - Ensures proper spacing above the native tab bar (which is ~80-90px tall)
  - Floating action buttons now sit comfortably above the tab bar
  - Applied fix to both ProjectDetailScreen and NewScriptScreen
  - **Files Modified**:
    - `src/screens/ProjectDetailScreen.tsx:164` - Increased bottom padding
    - `src/screens/NewScriptScreen.tsx:216` - Increased bottom padding

### Projects Screen Cleanup
- **Removed Redundant Heading**: Cleaned up the Projects screen by removing the duplicate "My Projects" heading
  - The native tab bar already displays "Projects" at the top
  - Removed the large "My Projects" heading below the header to avoid redundancy
  - Cleaner, more native iOS look with less visual clutter
  - Content starts immediately after the navigation header
  - **Files Modified**:
    - `src/screens/ProjectsScreen.tsx:174-180` - Removed "My Projects" heading text

### Native Bottom Tabs Implementation
- **Migrated to React Native Bottom Tabs**: Replaced custom tab bar with native iOS bottom tabs
  - **Native Performance**: Using `@bottom-tabs/react-navigation` for true native tab bar rendering
  - **SF Symbols Icons**: Leveraging Apple's SF Symbols for crisp, native icons
    - Projects: `square.grid.2x2` - Grid icon for project list
    - Create: `plus.circle.fill` - Filled plus circle for creation
    - Profile: `person.circle` - Person icon for profile
  - **Haptic Feedback**: Native haptic feedback enabled on tab press
  - **Apple Blue Theme**: Active tabs use iOS accent blue (#007AFF)
  - **Benefits**:
    - True native look and feel on iOS
    - Better performance - no JavaScript rendering overhead
    - Automatic adaptation to iOS system themes
    - Native animations and transitions
    - Consistent with iOS design guidelines
  - **Removed**:
    - Custom BlurView tab bar background
    - Custom LinearGradient center button
    - Lucide React Native icons (Grid2x2, Plus, User)
    - Custom tab bar styling and animations
  - **Files Modified**:
    - `App.tsx:1-30,102-141` - Migrated from createBottomTabNavigator to createNativeBottomTabNavigator

### Zeego Context Menu Migration
- **Replaced ActionSheet with Native Context Menus**: Migrated all long-press popups to use Zeego's native iOS context menus
  - **ProjectsScreen Context Menu**:
    - Long-press on project cards now shows native iOS context menu
    - **Medium haptic feedback** when long-pressing to open menu
    - Menu items: Edit Name, Take Photo, Choose from Library, Delete (destructive)
    - Native SF Symbols icons (pencil, camera, photo.on.rectangle, trash)
    - **Light haptic feedback** on all menu item selections
    - Separator before destructive actions
  - **TakesScreen Context Menu**:
    - Long-press on take cards shows native context menu
    - **Medium haptic feedback** when long-pressing to open menu
    - Menu items: Edit Take Name, Delete (destructive)
    - SF Symbols icons (pencil, trash)
    - **Light haptic feedback** on menu selections
    - Integrated with rename modal workflow
  - **Enhanced Haptic Feedback**:
    - **Long press**: Medium impact when context menu opens (more noticeable)
    - **Menu selection**: Light impact for each action
    - **Delete confirmation**: Success notification when deletion completes
    - **Cancel actions**: Light impact when canceling
    - **Rename modal**: Light impact on Save and Cancel buttons
    - Consistent haptic patterns throughout the app for better UX
  - **Benefits**:
    - Native iOS look and feel - no custom styling needed
    - Better performance and smoother animations
    - Consistent with iOS system behavior
    - Reduced code complexity
    - Premium tactile feedback on all interactions
  - **Removed**:
    - @expo/react-native-action-sheet dependency usage
    - ActionSheetProvider wrapper from App.tsx
    - Custom action sheet styling and configuration
    - isActionSheetVisible state management
  - **Files Modified**:
    - `src/screens/ProjectsScreen.tsx:8,12-19,231-243,223-385` - Added long-press haptics and ContextMenu
    - `src/screens/TakesScreen.tsx:7,20-39,81-112,204-209,343-367,186-267` - Added haptics throughout and migrated to ContextMenu
    - `App.tsx:1-31,106-222` - Removed ActionSheetProvider import and wrapper

### iOS 26 Native Components Implementation
- **Large Header Titles**: Implemented native iOS large header titles using React Navigation Native Stack
  - **Configuration**: `headerLargeTitle: true` and `headerTransparent: true` in screen options
  - **ScrollView Setup**: Using `contentInsetAdjustmentBehavior="automatic"` for proper content adjustment
  - **Demo Screen**: `LargeHeaderDemoScreen` showcasing media library with large header
  - **Features**:
    - Large, bold header text that shrinks on scroll
    - Transparent header background with blur effect
    - Automatic content inset adjustment
    - Native iOS scrolling behavior

- **Zeego Context Menu**: Native iOS context menus with long-press interaction
  - **Implementation**: Using `zeego` package for native context menus
  - **Features**:
    - Long-press to trigger context menu
    - Native iOS look and feel (no custom styling needed)
    - Support for menu items, submenus, separators, and destructive actions
    - SF Symbols icons integration
    - Haptic feedback on selection
  - **Demo**: Context menu example in `IOS26DemoScreen` with Edit, Share, Favorite, and Delete actions

- **Native Bottom Tabs**: Liquid glass bottom tabs ready for implementation
  - **Packages**: Installed `react-native-bottom-tabs` and `@bottom-tabs/react-navigation`
  - **Current Implementation**: Using custom liquid glass tab bar with BlurView
  - **Future Enhancement**: Can migrate to native bottom tabs for better performance

- **Bottom Sheet Modals**: Native iOS-style bottom sheets using @gorhom/bottom-sheet
  - **Features**:
    - Multiple snap points (25%, 50%, 90%)
    - Pan down to close gesture
    - Backdrop with opacity
    - Smooth animations
    - Full-screen capability
  - **Configuration**: enablePanDownToClose for iOS feel
  - **Demo**: Interactive bottom sheet in `IOS26DemoScreen`

- **iOS-Style Switch**: Native iOS switch components
  - **Implementation**: Using React Native's built-in Switch component
  - **Styling**:
    - Custom track colors (blue when active, gray when inactive)
    - White thumb color
    - Transparent background for iOS
  - **Integration**: Haptic feedback on toggle
  - **Demo**: Multiple switch examples in `IOS26DemoScreen` (Notifications, Dark Mode, Auto-Save)

- **Date & Time Pickers**: Native iOS date and time picker components
  - **Package**: Using `@react-native-community/datetimepicker`
  - **Modes**: Support for both date and time selection
  - **Display**: iOS spinner style for native feel
  - **Styling**: Text color configuration for visibility on different backgrounds
  - **Integration**: Haptic feedback on selection
  - **Demo**: Date and time picker examples in `IOS26DemoScreen`

- **Navigation Updates**:
  - Migrated ProjectsStack to use `createNativeStackNavigator` for large header support
  - Added two new demo screens: `iOS26Demo` and `LargeHeaderDemo`
  - Updated ProfileScreen with navigation to demo screens
  - All demo screens use native stack with large headers and transparent backgrounds

- **Files Created**:
  - `src/screens/iOS26DemoScreen.tsx` - Comprehensive demo of all iOS 26 components
  - `src/screens/LargeHeaderDemoScreen.tsx` - Large header title demonstration

- **Files Modified**:
  - `App.tsx:7-8,27-28,35,57-105` - Added native stack navigator and demo screens
  - `src/screens/ProfileScreen.tsx:1-182` - Added navigation buttons to demo screens
  - `package.json` - Added react-native-bottom-tabs and @bottom-tabs/react-navigation

### iOS 26 Liquid Glass Design System
- **Complete Design Overhaul**: The entire app has been redesigned with iOS 26's Liquid Glass aesthetic
  - **Liquid Glass Navigation Bar**:
    - Frosted glass blur effect with 80 intensity
    - Semi-transparent background (rgba(0, 0, 0, 0.4))
    - Subtle border with rgba(255, 255, 255, 0.1)
    - Floating design that sits above content
    - Gradient center button with blue glow shadow
    - Active tab indicators with subtle blue background
    - Icon stroke weight increases when active (2.5 vs 2)
  - **Minimalistic Apple-Inspired Design**:
    - Pure black backgrounds (#000000)
    - Frosted glass cards with blur effects
    - Subtle borders (rgba(255, 255, 255, 0.08))
    - Apple Blue accent color (#007AFF)
    - SF Pro inspired typography
    - Generous spacing and rounded corners (24px, 28px)
  - **Liquid Glass Components**:
    - `LiquidGlassCard`: Reusable frosted glass card component
    - `LiquidGlassButton`: Interactive button with blur and haptics
    - `LiquidGlassTheme`: Complete design system with colors, spacing, shadows
  - **Screen Updates**:
    - **Projects Screen**: Frosted glass header, redesigned project cards with blur, elegant empty state
    - **Create Screen**: Gradient action buttons with blur overlay, centered layout, descriptive text
    - **Profile Screen**: Beautiful profile card, glass preference cards, animated toggle switches
  - **Design Philosophy**:
    - Minimalism first - clean, uncluttered interfaces
    - Depth through glass effects, not heavy shadows
    - Smooth animations and haptic feedback
    - Consistent spacing using 8pt grid system
    - Typography hierarchy with clear visual weights
  - **Apple-Style Interactions**:
    - Light haptic feedback on all interactions
    - Pressed states with opacity changes
    - Smooth blur intensity transitions
    - Native iOS gesture support
  - **Files Created**:
    - `src/components/LiquidGlassCard.tsx` - Reusable glass card component
    - `src/components/LiquidGlassButton.tsx` - Interactive glass button
    - `src/theme/liquidGlass.ts` - Complete design system
  - **Files Modified**:
    - `App.tsx:11,29,76-165` - Liquid Glass tab bar with BlurView background
    - `src/screens/ProjectsScreen.tsx:4,10,201-398` - Complete redesign with glass effects
    - `src/screens/CreateScreen.tsx:5-9,16-75,77-206` - Gradient cards with blur overlay
    - `src/screens/ProfileScreen.tsx:1-228` - Glass cards with elegant profile layout

### AI Video Feature with Voice Avatar Selection
- **AI-Generated Video with Professional Avatars**: New AI Video feature allows users to create videos with AI avatars reading their scripts
  - **Voice Avatar Selection Screen**:
    - 6 professional AI avatars with unique voices (3 male, 3 female)
    - High-quality avatar images with play button previews
    - Filter by gender: All, Male, or Female
    - Each avatar displays: name, accent (American/British/Australian), and description
    - Selected avatar shows checkmark badge and blue border
  - **Slick, Modern Design**:
    - Dark slate theme (#0F172A) matching app aesthetic
    - Grid layout with 2 columns of avatar cards
    - Beautiful rounded cards with hover states
    - Professional gradient overlays on avatar images
    - Play button overlay to preview voice samples
  - **Navigation Flow**:
    - Script View → AI Video button → Voice Avatar Selection → Generate AI Video
    - Works from both ProjectDetailScreen and NewScriptScreen
    - Passes script text to AI Video screen for generation
  - **Avatar Options**:
    - James (Male, American) - Professional, clear voice
    - Sophia (Female, British) - Warm, engaging tone
    - Marcus (Male, British) - Confident, authoritative
    - Emma (Female, American) - Friendly, conversational
    - David (Male, Australian) - Energetic, dynamic
    - Olivia (Female, American) - Professional, articulate
  - **Future Integration**: Ready for API integration with services like ElevenLabs, D-ID, or Synthesia
  - **Files Created**:
    - `src/screens/AIVideoScreen.tsx` - Voice avatar selection interface
  - **Files Modified**:
    - `App.tsx:24,63` - Registered AIVideo screen in navigation stack
    - `src/screens/ProjectDetailScreen.tsx:223-229` - Connected AI Video button to navigation
    - `src/screens/NewScriptScreen.tsx:265-280` - Connected AI Video button to navigation

### On-The-Fly Speed Controls During Recording
- **Real-Time Speed Adjustment While Recording**: Users can now adjust reading speed during recording with intuitive +/- buttons
  - **Speed Controls Visible During Recording**:
    - Red minus button (left) to decrease speed
    - Green plus button (right) to increase speed
    - WPM (Words Per Minute) display above each button showing current reading speed
    - Speed adjusts in real-time as you record
  - **Clean Recording Interface**:
    - All other controls (Resize, Font size, Start point, Effects) are hidden during recording
    - Only speed controls remain visible for minimal distraction
    - Camera flip button also hidden during recording
  - **Dynamic Speed Range**:
    - Minimum: 60 WPM (0.5x speed)
    - Maximum: 240 WPM (2x speed)
    - Increments: 0.1x per button press (~12 WPM steps)
    - Default: 96 WPM (0.8x speed)
  - **Visual Feedback**:
    - WPM updates instantly as you adjust speed
    - Word highlighting pace changes immediately to match new speed
    - Smooth transitions between speed levels
  - **User Benefits**:
    - Slow down if speaking too fast or stumbling
    - Speed up to match a faster delivery pace
    - Perfect for adjusting to your natural speaking rhythm on the fly
    - No need to stop recording to change speed
  - **Files Modified**:
    - `src/screens/TeleprompterScreen.tsx:6,544-575` - Added Plus/Minus icons and speed control buttons during recording

### Adaptive Reading Speed with Speed Control
- **Speed Slider Now Controls Reading Pace**: The speed slider now directly affects the word highlighting pace during recording
  - **Dynamic Speed Adjustment**:
    - Base reading speed reduced from 150 WPM to 120 WPM for more comfortable pacing
    - Default speed slider set to 0.8 (96 WPM) for slower, easier reading
    - Speed slider range: 0.5x to 2x (60 WPM to 240 WPM)
    - Real-time calculation: `effectiveWPM = 120 * speed`
  - **Better Voice Adaptation**:
    - Voice detection now respects the speed slider setting
    - Words advance based on your speaking pace AND your configured speed
    - Adjust speed before recording to match your natural reading pace
    - Slower default helps beginners and reduces rushing
  - **Improved User Experience**:
    - Set your preferred reading speed before starting
    - Word highlighting follows your configured pace
    - More control over the recording experience
  - **Files Modified**: `src/screens/TeleprompterScreen.tsx:34,59-60,105-112` - Removed hardcoded WPM, integrated speed slider into voice detection logic

### Teleprompter with Word Highlighting & Voice Detection
- **Interactive Reading Experience**: The teleprompter now highlights words as you read them and adapts to your speaking pace
  - **Word-by-Word Highlighting**:
    - Current word is highlighted in blue (#60A5FA) with a subtle background
    - Already-read words appear gray (#9CA3AF)
    - Upcoming words remain white
    - Smooth visual feedback as you progress through the script
  - **Auto-Scrolling**: Text automatically scrolls to keep the current word visible
    - Scroll position centers on the active word
    - Disabled manual scrolling during recording to prevent disruption
    - Smooth animated scroll transitions
  - **Voice Detection & Speed Adaptation**:
    - Uses device microphone to detect when you're speaking
    - Advances words based on your actual reading speed
    - Audio level threshold at -45dB for speech detection
    - Automatically adjusts word progression to match your voice
    - Pauses advancement when you pause speaking
  - **Clean Recording Interface**:
    - All control buttons (Resize, Font Size, Speed, etc.) hidden during recording
    - Only stop button remains visible
    - Camera flip button hidden to minimize distractions
    - Focus on your performance with minimal UI
  - **Automatic Navigation to Takes**:
    - Clicking stop button saves the video and immediately opens Takes screen
    - No notification prompts - direct navigation for smooth workflow
    - See your recording instantly after stopping
  - **Technical Implementation**:
    - Uses Expo Audio for voice detection with 100ms update intervals
    - ScrollView with word refs for precise positioning
    - React Native's flex-wrap for natural text flow
    - Audio metering to detect speech levels
    - Time-based word advancement synchronized with voice
  - **Files Modified**: `src/screens/TeleprompterScreen.tsx:1-566` - Complete rewrite with voice detection, word highlighting, and auto-scroll

### Inline Script Editing in Teleprompter
- **Edit Button Now Functional**: Fixed the Edit button in the teleprompter recording view to enable real-time script editing
  - **Click Edit to Modify**: Clicking the Edit button now opens an editable text field with the current script
  - **Full-Featured Editor**:
    - Large, readable text input with dark background
    - Multiline editing support
    - Auto-focus for immediate typing
    - Save and Cancel buttons for easy control
  - **Live Updates**: Changes are processed and saved immediately when you click Save
  - **Script Reprocessing**: Edited text is automatically processed with proper timing, pauses, and emphasis
  - **Smooth UX**:
    - Keyboard-aware layout prevents text from being hidden
    - Cancel button discards changes and returns to read-only view
    - Save button updates the script in your library
  - **Perfect for Quick Fixes**: Edit typos, rephrase sentences, or make adjustments without leaving the recording view
  - **Files Modified**: `src/screens/TeleprompterScreen.tsx:38-40,149-184,250-295` - Added edit mode state, handlers, and UI

### AI Magic Writer Streamlined - Direct to Voice Input
- **Removed AI Script Selection Screen**: Streamlined the AI Magic Writer flow for better UX
  - **Previous Flow**: Home → AI Magic Writer → AI Script Selection → Voice Input → Script Generation → Project Detail
  - **New Flow**: Home → AI Magic Writer → Voice Input → Script Generation → Project Detail
  - **Skipped Screen**: Removed the AIWriterSelectionScreen (4 script type options) to reduce friction
  - **Generic Prompt**: Now uses a simple generic prompt: "Tell me about your video idea in 10 words?"
  - **Faster Workflow**: Users can immediately start recording their voice without choosing a script type
  - **Better UX**: Less steps = faster script generation = happier users
  - **Files Modified**:
    - `src/screens/CreateScreen.tsx:40-48` - Updated AI Magic Writer to navigate directly to AIVoiceInput
    - `src/screens/AIVoiceInputScreen.tsx:28-31` - Simplified prompt to generic message
    - `src/screens/AIScriptLoadingScreen.tsx:167-184` - Updated to use generic script generation prompt and title
  - **Navigation Reset Still Works**: Pressing back from the generated script still goes directly to home screen

### AI Writer Navigation Flow Fixed
- **Direct Home Navigation After Saving Script**: Fixed the navigation flow when using the AI Magic Writer feature
  - **Previous Behavior**: After saving a script, clicking back would navigate through all previous screens (AI Script Generator → Voice Input → Script Loading → etc.)
  - **New Behavior**: After saving a script, clicking back now goes directly to the home screen (Projects list)
  - **Technical Implementation**: Uses React Navigation's `reset()` method to clear the navigation stack
  - **Navigation Stack Reset**: After script generation completes, the stack is reset to only contain:
    1. ProjectsList (home screen)
    2. ProjectDetail (current script)
  - **Better UX**: Users can quickly return to their projects without navigating back through the AI flow
  - **Complete Flow**: Home → AI Magic Writer → AI Writer Selection → Voice Input → Script Generation → Project Detail → (back button) → Home
  - **File Modified**: `src/screens/AIScriptLoadingScreen.tsx:71-79` - Changed from `navigation.navigate` to `navigation.reset` with proper stack configuration

### AI Magic Writer Button Connected
- **Home Screen Plus Button → AI Magic Writer**: Fixed the AI Magic Writer button in the Create screen (plus button) to properly navigate to the AI Writer feature
  - **Seamless Navigation**: When you click "AI Magic Writer" from the Create screen, it now navigates you to the AIWriterSelectionScreen
  - **Same Experience as Project View**: The AI Writer flow from the home screen now matches the same AI Writer experience you get when creating scripts within a project
  - **Complete Flow**: Create Screen → AI Writer Selection → Voice Input → Script Generation → Project Detail
  - **Unified Navigation**: Uses React Navigation's `CommonActions.navigate` to properly navigate to the ProjectsTab stack with the AIWriterSelection screen
  - **File Modified**: `src/screens/CreateScreen.tsx:39-49` - Updated the AI Magic Writer button's `onPress` handler to navigate to AIWriterSelection

### Recording Flow Fixed - Auto-Navigate to Takes Screen
- **Fixed End Recording Navigation**: When you finish recording a video reading your script, clicking the end recording button now properly saves the take and automatically navigates you to the Takes screen
  - **Simplified Navigation Logic**: Removed complex error handling and timeouts that were causing navigation issues in TeleprompterScreen
  - **Added Debug Logging**: Added console logs to help track navigation flow for debugging
  - **Fixed Missing Navigation Prop**: Updated NewScriptScreen to pass the navigation prop to TeleprompterScreen (was missing before, causing navigation to fail)
  - **Complete Flow Works**: AI Writer → Voice Input → Script Generation → Record Video → Takes Screen (all automated now)
  - **Graceful Fallback**: If navigation fails for any reason, shows a "Video Saved!" notification
  - **Files Modified**:
    - `src/screens/TeleprompterScreen.tsx:68` - Simplified stopRec function with clearer navigation logic
    - `src/screens/NewScriptScreen.tsx:134` - Added navigation prop when rendering TeleprompterScreen

### AI Writer Voice-to-Script Feature Fixed
- **Real Speech-to-Text Transcription**: Fixed the AI Writer mode to properly analyze vocal input and create scripts
  - **OpenAI Whisper Integration**: Uses OpenAI's `gpt-4o-transcribe` model to accurately transcribe voice recordings
  - **Removed Mock Data**: Replaced hardcoded placeholder text with actual transcription of user's voice
  - **Visual Feedback**: Added "Analyzing your voice..." message and "Transcribing..." state during audio processing
  - **Disabled Button During Transcription**: Button turns gray and is disabled while transcribing to prevent duplicate submissions
  - **Error Handling**: Graceful error handling if transcription fails
  - **Flow**: Record voice → Transcribe with OpenAI → Generate script with Gemini → Save to library
  - **Files Modified**: `src/screens/AIVoiceInputScreen.tsx` now imports and uses `transcribeAudio` from `src/api/transcribe-audio.ts`

### AI Script Generator with Voice Input & Gemini Integration
- **Complete AI Script Generation Flow**: Implemented a beautiful 3-screen flow for AI-powered script generation

  **Screen 1: AI Script Type Selection** (`AIWriterSelectionScreen.tsx`)
  - 4 beautiful card options with gradient backgrounds and emojis
  - Pitch My Business (💼), Video Sales Letter (✉️), Script with Tips (💡), News to Share (🔥)

  **Screen 2: Voice Input** (`AIVoiceInputScreen.tsx`)
  - Conversational prompt that changes based on selected script type
  - Large "Tap to Start" button with pulsing animation
  - Records user's voice input (10 words about their business/idea)
  - Animated ripple effects during recording
  - Red "Tap to Stop" when recording is active
  - Cute robot character at the bottom
  - "Start Listening" button for easy access

  **Screen 3: Script Generation** (`AIScriptLoadingScreen.tsx`)
  - "Writing Your Script" title with animated progress bar
  - Real-time percentage display (0-100%)
  - Multi-stage status updates:
    - "Analyzing your input..." (0-30%)
    - "Crafting your script..." (30-60%)
    - "Adding final touches..." (60-90%)
    - "Almost done..." (90-100%)
  - **Google Gemini 2.0 Flash Integration**:
    - Generates professional teleprompter scripts
    - Customized system prompts for each script type
    - Optimized for 30-60 second videos
    - Includes hook, value proposition, and call-to-action
    - Uses structured prompts for better results
  - Automatically saves generated script to library
  - Navigates to ProjectDetail screen when complete

- **Navigation Flow**: AIWriterSelection → AIVoiceInput → AIScriptLoading → ProjectDetail
- **Beautiful Design**: Dark blue theme (#2C3E5A) with robot mascot throughout
- **Error Handling**: Graceful fallback if API fails
- **API**: Uses Google Gemini 2.0 Flash with thinking budget disabled for faster responses

### AI Script Generator Selection Screen
- **AI Writer Feature**: When clicking the "AI Writer" button in the script editor, users now see a beautiful selection screen with 4 script type options
  - **Pitch My Business or Personal Profile**: Create a compelling pitch for your business or personal brand (💼)
  - **Video Sales Letter**: Generate a persuasive video sales letter (✉️)
  - **Script with Tips**: Create an informative script with helpful tips (💡)
  - **News to Share**: Share breaking news or important updates (🔥)
  - Each option is displayed as a beautiful card with gradient backgrounds and emojis
  - Tapping any option navigates to the script editor with the selected type pre-configured
  - Clean dark slate theme (#334155) matching the app design
  - Professional header with back navigation
  - Smooth navigation flow from NewScript → AIWriterSelection → back to NewScript with context
  - File: `src/screens/AIWriterSelectionScreen.tsx`

### Take Management with Long Press
- **Long Press to Edit or Delete Takes**: Users can now long press on any take card to access quick actions
  - **Haptic Feedback**: Medium impact haptic when long pressing triggers the action menu
  - **iOS-Style Action Sheet**: Native iOS action sheet with two options:
    - **Edit Take Name**: Opens a modal to rename the take
      - Pre-filled with current take name (or default "Take 1", "Take 2", etc.)
      - Input field with auto-focus for quick editing
      - Save button stores the custom name
      - Custom names persist across app restarts
      - Success haptic notification when saved
    - **Delete**: Confirms deletion with an alert dialog
      - Shows destructive red button in action sheet
      - Confirmation alert with warning message that action cannot be undone
      - Deletes take video and thumbnail from library
      - Updates UI immediately after deletion
      - Success haptic notification when deleted
    - **Cancel**: Dismisses the action sheet
  - **Custom Take Names**: Takes can now have custom names that override the default numbering
    - Default names: "Take 1", "Take 2", "Take 3", etc.
    - Custom names displayed in both the take list and throughout the app
    - Stored in the RecordingEntry model as `customName` field
  - **State Management**: Added `renameTake` function to library store for persisting custom names
  - **Dark Theme**: Action sheet and modals styled to match app's dark theme
  - **Smooth UX**: All interactions include appropriate haptic feedback for premium feel
  - **Blocked Interactions**: Cannot interact with takes while action sheet is open
  - **Streamlined UI**: Removed three-dot menu from Takes screen for cleaner interface
  - Works seamlessly with existing take navigation (tap to view details, long press for actions)

### Simplified Bottom Navigation
- **Streamlined Navigation Bar**: Removed unnecessary tabs to focus on core functionality
  - Kept only 3 essential tabs:
    - **Projects** (Home) - Grid icon for viewing all your projects
    - **Create** (Plus button) - Blue circle with plus icon for creating new content
    - **Profile** - User icon for profile settings
  - Removed tabs: Learn and Ideas (not relevant for current MVP)
  - Cleaner, more focused user experience
  - Less clutter in the navigation bar

### Edit Profile Picture Feature (Latest)
- **Long Press to Edit Profile Picture**: Added the ability to change project thumbnails
  - New "Edit Profile Picture" option in the long press menu
  - Two ways to add a profile picture:
    - **Take Photo**: Opens camera to take a new photo
    - **Choose from Library**: Select existing photo from device library
  - Built-in image cropping with 1:1 aspect ratio for perfect square thumbnails
  - Automatic permission requests for camera and photo library
  - Haptic feedback for successful photo selection
  - Photos are immediately displayed as project thumbnails
  - Works seamlessly with existing project navigation

### MVP Focus - Feature Buttons Removed
- **Streamlined Projects Home Screen**: Removed the feature buttons section to focus on MVP functionality
  - Removed buttons: Avatars/twins, Eye Contact, Auto Subtitles, Show more
  - Kept only the essential Projects list for a cleaner, focused user experience
  - Users can create new projects directly from the Create tab (+ button in bottom navigation)
  - Cleaned up unused imports and code

### Project Long Press Actions - Modal Blocking
- **Improved Action Sheet UX**: When long pressing on a project to show the Edit/Delete menu, the interface now properly prevents accidental taps
  - **Blocked Interactions**: Cannot click on other projects while the action sheet is open
  - **Click Outside to Cancel**: Tapping outside the action sheet cancels the menu and restores normal functionality
  - **Pointer Events Control**: Uses React Native's `pointerEvents` to disable the project list when menu is active
  - **State Management**: Tracks action sheet visibility to control user interactions
  - Prevents accidental navigation to wrong projects during edit/delete operations

### Project Long Press Actions
- **Long Press to Edit or Delete Projects**: Users can now long press on any project in the Projects list to access quick actions
  - **Haptic Feedback**: Medium impact haptic when long pressing triggers the action sheet
  - **Action Sheet Menu**: Native iOS-style action sheet with two options:
    - **Edit Name**: Opens a native prompt dialog to rename the project
      - Pre-filled with current project name
      - Light haptic feedback on open
      - Success haptic notification when saved
    - **Delete**: Confirms deletion with an alert dialog
      - Shows destructive red button
      - Warning message explains that all associated recordings will be deleted
      - Light haptic feedback when opening dialog
      - Success haptic notification when deleted
    - **Cancel**: Dismisses the action sheet
  - **Dark Theme**: Action sheet styled to match app's dark theme
  - **Smooth UX**: All interactions include appropriate haptic feedback for premium feel
  - Works seamlessly with existing project navigation (tap to open, long press for actions)

### Video Recording Fix (Latest)
- **Fixed Record Button**: The record button in the teleprompter now properly starts video recording
  - Fixed async/await issue in `startRec` function that was preventing recording from starting
  - Recording now begins immediately when the record button is pressed
  - Timer starts counting as expected
  - Video thumbnails are automatically generated at 1 second into the recording
  - First take's thumbnail automatically becomes the project profile image
  - After recording, users are automatically navigated to the Takes view to see their recording

### Takes View & Video Thumbnails
- **Takes Screen**: New dedicated screen to view all recorded takes for a project
  - Displays all takes in chronological order (Take 1, Take 2, etc.)
  - Each take shows:
    - Video thumbnail generated from the recording
    - Duration badge (e.g., "00:34")
    - Date and time of recording (e.g., "Oct 27, 2025  17:41")
  - Floating blue record button at bottom to record new takes
  - "Script" link in header to navigate back to script editor
  - Clean slate gray background (#475569) matching reference design

- **Video Thumbnail Generation**: Automatic thumbnail creation for all recordings
  - Thumbnails generated at 1 second into the video
  - Stored alongside video recordings
  - Used in both Takes view and Projects list
  - First take's thumbnail becomes the project thumbnail

- **Enhanced Projects List**:
  - Project thumbnails now display video thumbnails from takes
  - Video count badge shows number of recorded takes (e.g., "🎥 1")
  - Clicking project with recordings navigates directly to Takes view
  - Clicking project without recordings goes to script editor
  - Thumbnails show pencil icon as placeholder if no recordings yet

- **Automatic Navigation**:
  - After recording stops, automatically navigates to Takes view
  - User immediately sees their newly recorded take
  - Can record additional takes or navigate back to script

### Teleprompter Settings Screen
- **Comprehensive Settings Menu**: Added a full-featured settings screen accessible from the teleprompter record view
  - Clicking the settings gear icon in the top-right opens the settings screen
  - Clean, organized layout with grouped sections matching professional teleprompter apps

  **CAMERA Settings:**
  - Front Facing Quality (720p default, adjustable)
  - Rear Facing Quality (720p default, adjustable)
  - Camera Option (Effects)
  - Enable Cinematic mode toggle (with description)
  - Enable Live Streaming toggle
  - Mirror Front Camera toggle

  **SCRIPT Settings:**
  - Words Per Minute (270 default) - Controls prompter scrolling speed
  - Automatic Prompter Stop (OFF default) - Auto-stop recording after script ends
  - Adjust Teleprompter Speed toggle (ON) - Speed adjustment per line based on word count
  - Pause On Silence toggle - Auto-pause when no talking detected
  - Script Position (Top Center) - Position of script relative to camera

  **PIVO Settings:**
  - Connect a Pivo Device - Bluetooth connection for 360° rotation tracking
  - See demo video - Learn about PIVO features

  **OTHER Settings:**
  - Email Notification toggle (ON) - Get notified when uploads complete
  - Uploads acceleration toggle
  - Default Video Speech Language (English) - For automatic captions
  - Speech Recognition toggle (ON) - Auto-transcription
  - Outro of business card toggle - Add card animation on export
  - Outro Popup toggle - Control export pop-ups

  - Settings are saved in component state (can be persisted later)
  - Back button returns to recording view
  - Smooth navigation between recording and settings
  - Professional dark theme matching the reference design

### Record Button in New Script Screen
- **Immediate Recording**: The record button now works immediately when creating a new script
  - No need to save the project first before recording
  - Button is disabled (gray) until you type some script text
  - Button turns red and becomes active as soon as you have script content
  - Opens TeleprompterScreen directly for immediate video recording
  - Script is automatically saved to library when you stop recording
  - Tab bar automatically hides during recording for full-screen experience
  - Returns to script editor when you exit recording mode

### Bottom Action Bar with Semi-Transparent Background
- **Updated Bottom Floating Buttons**: The bottom action bar in ProjectDetailScreen now has a black background with 85% opacity
  - Creates a subtle semi-transparent effect that allows the content beneath to show through slightly
  - Maintains button visibility while providing a modern, polished look
  - Background color: rgba(0, 0, 0, 0.85)
  - Rounded pill shape with consistent padding and shadow

### Bottom Navigation Bar Hidden in Record Mode
- **Tab Bar Auto-Hide**: The bottom navigation bar now automatically hides when entering record/teleprompter mode
  - Provides full-screen immersive recording experience
  - Tab bar reappears when exiting record mode
  - Smooth transition when toggling between modes
  - Cleanup handling ensures tab bar always returns on exit

### TeleprompterScreen Design Refinements
- **Enhanced Text Display**: Cloned design from professional reference screenshot
  - Larger, bolder text (font-semibold) for better readability while recording
  - Optimized line height (44px) for comfortable reading
  - Text positioned higher (80px from top) to maximize visibility
  - Increased container height (55%) for more text display
  - Tighter horizontal padding (px-6) for better text alignment
  - Improved Edit button styling with better opacity and spacing

### TeleprompterScreen Complete Redesign
- **Cloned from Professional Teleprompter App Design**: Exact recreation matching industry-standard teleprompter apps
  - **Full-Screen Camera Background**:
    - Camera covers entire screen from edge to edge
    - Provides immersive recording experience
    - No background overlays or boxes blocking camera view
  - **Top Header Bar**:
    - X button (left) - Exit recording
    - Green recording indicator dot (center)
    - Settings gear icon (right)
    - All icons overlayed directly on camera with no background
  - **Text Display - Direct Overlay**:
    - Text rendered directly on camera view (no semi-transparent box)
    - Positioned on left side starting below header
    - Large, readable white text with relaxed line spacing
    - Maximum height of 50% to keep bottom half clear for face
    - Edit button below text with subtle dark background
  - **Bottom Control Buttons (5 icons)**:
    - Clean layout without background box
    - Icons evenly spaced across bottom
    - White icons with labels underneath:
      - **Resize**: Maximize icon - adjust text container size
      - **Font size**: "A" text - change text size
      - **Speed**: Gauge icon - control scrolling speed
      - **Start point**: Document icon - set script start position
      - **Effects**: Sparkles icon - visual effects
    - When clicked, slider appears above controls
  - **Recording Controls (Bottom Row)**:
    - Timer (00:00) on left side
    - Large white record button in center (64px)
      - White background with red circle when ready
      - Shows red square when recording
    - Camera flip button (rotate icon) on right side
  - **No Bottom Navigation Bar**: Tab bar completely hidden during recording
  - **Clean, Professional Look**: Matches industry-standard teleprompter apps like PromptSmart, Teleprompter Pro
  - **Interactive Controls**: Clicking any control button toggles its slider visibility with "Reset" option
  - **Front/Back Camera**: Support for switching between front and back cameras during recording
  - **Video Recording**: Videos are saved to your recordings library with proper metadata

### Record Video Button Fix
- **Fixed Record Video Button**: The red record video button in ProjectDetailScreen now works properly
  - When clicked, it opens the redesigned TeleprompterScreen with full video recording functionality
  - Camera view with text overlay for reading scripts while recording
  - Videos are saved to your recordings library with proper metadata
  - Returns to project detail view when finished

### Save Script to Projects
- **Fixed Save Functionality**: New scripts now properly save to your projects list
  - When you click "Save" in the exit modal, the script is processed and stored
  - Scripts appear immediately in your Projects list
  - Uses the title you entered or defaults to "Untitled Script"
  - Scripts are saved with proper formatting, timing, and emphasis
  - All saved scripts are persisted using AsyncStorage

### Exit Confirmation Modal
- **Save/Cancel Modal**: When clicking the back button in the New Script view, a modal now appears asking if you want to save changes:
  - Only shows if there's content in the title or script text fields
  - Three options available:
    - **Save**: Saves the script and returns to previous screen
    - **Don't Save**: Discards changes and returns to previous screen
    - **Cancel**: Closes modal and stays in the editor
  - Clean dark-themed modal matching app design
  - Semi-transparent overlay for better focus

### Project Detail View & Navigation Fix
- **Fixed Project Navigation**: Projects are now clickable and properly navigate to the detail view
- **New Project Detail Screen**: When you click on a project, you now see:
  - Back button to return to projects list
  - Undo/Redo buttons for editing
  - Timer display (00:34)
  - "Saved" status indicator
  - Project title display
  - Full-screen text editor for the script
  - **Keyboard Dismissal**: Now supports smooth keyboard dismissal by:
    - Swiping down on the keyboard (iOS standard behavior)
    - Tapping anywhere outside the text input
    - Interactive keyboard dismiss mode enabled
  - **Floating Action Buttons**: Bottom buttons now appear as transparent floating elements with NO background:
    - AI Writer button (icon only, no background circle)
    - Record Video button (large red circle with shadow)
    - AI Video button (icon only, no background circle)
    - Uses `pointerEvents="box-none"` for proper touch handling
  - Dark blue slate theme (#475569 background)
- **Stack Navigation**: Implemented proper stack navigation for Projects tab to support detail views
- **Create Screen Update**: Added close (X) button to exit the Create view

### Create Tab Redesign
- **New Create Screen**: Redesigned the + button view with 4 action buttons:
  1. Record No Script - Start recording without a teleprompter
  2. Import Video - Upload existing videos
  3. AI Magic Writer - Generate scripts with AI
  4. New Script - Create a script manually (now functional!)
- **Improved UX**: Added close button to exit Create view
- **New Script Screen**: When clicking "New Script", users see:
  - Empty project with timer at 00:00
  - "Set your project title" placeholder for title input
  - "Write your script here, or paste text from another app" placeholder for script body
  - Same header with Undo/Redo/Timer controls
  - Same bottom action bar with AI Writer, Record Video, and AI Video buttons
  - Keyboard dismissal by swiping down or tapping outside
  - Clean slate for creating new scripts from scratch
- **Projects Home Screen**: Simplified, focused view for MVP
  - Projects list showing all your projects with:
  - Project thumbnails
  - Project titles
  - Author information (Bryan El Alami)
  - Creation dates in readable format

- **Dark Theme**: Complete dark theme implementation across the app:
  - Black background (#000000)
  - Dark gray cards (#1F2937, #374151)
  - Blue accent color (#3B82F6)
  - Optimized text colors for readability

- **Updated Navigation**: Simplified bottom tab bar with only 3 tabs:
  - Projects tab (Grid icon) - Your home screen
  - Create tab (Plus icon in blue circle - center)
  - Profile tab (User icon)
  - Dark slate background (#1E293B)
  - No labels, icon-only design

- **Input Screen Redesign**: Dark themed creation screen with:
  - Black background
  - Dark gray input fields
  - Blue accent buttons
  - Improved contrast for better readability

## Features

- **Teleprompter Text Generation**: Transform ideas into formatted teleprompter scripts
- **AI-Powered**: Generate scripts from simple ideas using AI
- **Customizable Settings**:
  - Tone selection (Professional, Friendly, Persuasive, Confident, Inspiring)
  - Reading speed control (120-180 WPM)
  - Target duration (30s, 60s, 90s, 120s)
  - Automatic pause insertion
  - Emphasis markers

- **Video Recording**: Record videos while reading from the teleprompter
- **Projects Library**: Save and manage all your projects
- **Beautiful Dark UI**: Modern dark theme throughout the app

## Tech Stack

- **Framework**: Expo SDK 53 + React Native 0.76.7
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Icons**: Lucide React Native
- **Navigation**: React Navigation (Bottom Tabs)
- **State Management**: Zustand
- **Camera**: React Native Vision Camera (for video recording)

## App Structure

```
/src
  /screens
    - ProjectsScreen.tsx (Home screen with feature buttons and projects list)
    - ProjectDetailScreen.tsx (Individual project editor view)
    - NewScriptScreen.tsx (Empty script creation screen)
    - CreateScreen.tsx (Create menu with 4 action buttons)
    - AIWriterSelectionScreen.tsx (AI script type selection with 4 beautiful options)
    - AIVoiceInputScreen.tsx (Voice input screen with recording UI and animations)
    - AIScriptLoadingScreen.tsx (Script generation progress with Gemini AI integration)
    - InputScreen.tsx (Create/edit script screen)
    - TeleprompterScreen.tsx (Teleprompter display)
    - TakesScreen.tsx (View all takes/recordings for a project)
    - TakeDetailScreen.tsx (Individual take viewer)
    - RecordingsScreen.tsx (View saved recordings)
    - ProfileScreen.tsx (User profile)
  /components
    - TeleprompterDisplay.tsx (Scrolling teleprompter component)
  /services
    - lyricCueProcessor.ts (Text processing)
  /state
    - library.ts (Projects state management)
  /api
    - generate-teleprompter.ts (AI generation)
```

## Design System

### iOS 26 Liquid Glass Theme

#### Colors
- **Backgrounds**: Pure black (#000000), with subtle variations (#0A0A0A, #121212)
- **Glass Effects**:
  - Light: rgba(255, 255, 255, 0.08)
  - Medium: rgba(255, 255, 255, 0.12)
  - Heavy: rgba(255, 255, 255, 0.18)
- **Borders**: rgba(255, 255, 255, 0.08) for subtle separation
- **Accent**: Apple Blue (#007AFF) with lighter (#4A9EFF) and darker (#0051D5) variants
- **Text**:
  - Primary: #FFFFFF
  - Secondary: rgba(255, 255, 255, 0.70)
  - Tertiary: rgba(255, 255, 255, 0.50)
  - Quaternary: rgba(255, 255, 255, 0.30)

#### Typography (SF Pro Inspired)
- **Sizes**: 11px (xs) to 40px (4xl)
- **Weights**: Regular (400), Medium (500), Semibold (600), Bold (700)
- **Line Heights**: Tight (1.2), Normal (1.4), Relaxed (1.6)

#### Spacing (8pt Grid System)
- xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 20px
- 2xl: 24px, 3xl: 32px, 4xl: 40px, 5xl: 48px

#### Border Radius
- sm: 8px, md: 12px, lg: 16px, xl: 20px
- 2xl: 24px, 3xl: 28px, full: 9999px

#### Blur Intensities
- Light: 20, Medium: 40, Heavy: 60, Ultra Heavy: 80

#### Shadows
- **Small**: Subtle depth for cards
- **Medium**: Interactive elements
- **Large**: Prominent floating elements
- **Glow**: Blue glow for accent buttons

### Icons
Using Lucide React Native for modern, consistent iconography

## Next Steps

To continue development:
1. Implement the feature buttons functionality (Avatars, Eye Contact, Auto Subtitles)
2. Add more project templates
3. Enhance the Learn and Ideas tabs
4. Add project sharing capabilities
5. Implement premium features (Eye Contact, etc.)
