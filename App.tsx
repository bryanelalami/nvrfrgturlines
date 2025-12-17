import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeBottomTabNavigator } from "@bottom-tabs/react-navigation";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { useColorScheme, Platform, View } from "react-native";
import { BlurView } from "expo-blur";
import { LayoutGrid, User } from "lucide-react-native";

// Keep splash screen visible until we're ready
SplashScreen.preventAutoHideAsync();
import InputScreen from "./src/screens/InputScreen";
import TeleprompterScreen from "./src/screens/TeleprompterScreen";
import ProjectsScreen from "./src/screens/ProjectsScreen";
import ProjectDetailScreen from "./src/screens/ProjectDetailScreen";
import NewScriptScreen from "./src/screens/NewScriptScreen";
import TakesScreen from "./src/screens/TakesScreen";
import TakeDetailScreen from "./src/screens/TakeDetailScreen";
import RecordingsScreen from "./src/screens/RecordingsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import AIWriterSelectionScreen from "./src/screens/AIWriterSelectionScreen";
import AIVoiceInputScreen from "./src/screens/AIVoiceInputScreen";
import AIScriptLoadingScreen from "./src/screens/AIScriptLoadingScreen";
import AIVideoScreen from "./src/screens/AIVideoScreen";
import AIVideoGenerationScreen from "./src/screens/AIVideoGenerationScreen";
import VideoPlaybackScreen from "./src/screens/VideoPlaybackScreen";
import IOS26DemoScreen from "./src/screens/iOS26DemoScreen";
import LargeHeaderDemoScreen from "./src/screens/LargeHeaderDemoScreen";
import FolderViewScreen from "./src/screens/FolderViewScreen";
import RecordScreen from "./src/screens/RecordScreen";
import ImportVideoScreen from "./src/screens/ImportVideoScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import PaywallScreen from "./src/screens/PaywallScreen";
import VideoEditorScreen from "./src/screens/VideoEditorScreen";
import SubtitleStyleSelectorScreen from "./src/screens/SubtitleStyleSelectorScreen";
import AuthScreen from "./src/screens/AuthScreen";
import AnimatedSplashScreen from "./src/screens/AnimatedSplashScreen";
import { LyricCueProcessor, InputObject } from "./src/services/lyricCueProcessor";
import { useLibraryStore } from "./src/state/library";
import { usePreferencesStore } from "./src/state/preferences";
import { useOnboardingStore } from "./src/state/onboarding";
import { useNotificationsStore } from "./src/state/notifications";
import { useAuthStore } from "./src/state/auth";
import { initializeDatabase } from "./src/db/client";

// Check iOS version - iOS 26+ supports native bottom tabs
const isIOS = Platform.OS === "ios";
const iosVersion = isIOS ? parseInt(Platform.Version as string, 10) : 0;
const supportsNativeBottomTabs = isIOS && iosVersion >= 26;

// Create the appropriate tab navigator based on iOS version
const StandardTab = createBottomTabNavigator();
const NativeTab = createNativeBottomTabNavigator();
const ProjectsStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator(); // Root stack for full-screen modals

function PrompterTab({ navigation }: any) {
  const activeScriptId = useLibraryStore((s)=>s.activeScriptId);
  const scripts = useLibraryStore((s)=>s.scripts);
  const setActiveScript = useLibraryStore((s)=>s.setActiveScript);
  const upsertScript = useLibraryStore((s)=>s.upsertScript);
  const addNotification = useNotificationsStore((s)=>s.addNotification);

  const handleGenerate = (input: InputObject) => {
    console.log('📝 [PrompterTab] Generating script...');
    const script = LyricCueProcessor.processText(input);
    const id = upsertScript(script, { readingSpeed: input.reading_speed_wpm, tone: input.tone });
    setActiveScript(id);

    // Add notification for script generation
    console.log('📝 [PrompterTab] Adding script ready notification...');
    addNotification({
      type: 'ai_generation',
      title: 'Script Ready',
      message: 'Your teleprompter script has been generated and is ready to use.',
      metadata: { scriptId: id }
    });
    console.log('📝 [PrompterTab] Script generation complete');
  };

  const active = activeScriptId ? scripts[activeScriptId] : undefined;

  // Manage tab bar visibility when TeleprompterScreen is active
  React.useEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      if (active) {
        // Hide tab bar when viewing TeleprompterScreen
        parent.setOptions({
          tabBarStyle: { display: 'none' },
        });
      } else {
        // Show tab bar when viewing InputScreen
        parent.setOptions({
          tabBarStyle: undefined,
        });
      }
    }
  }, [active, navigation]);

  if (!active) {
    return <InputScreen onGenerate={handleGenerate} />;
  }
  return <TeleprompterScreen script={active.script} scriptId={active.id} onBack={() => setActiveScript(null)} />;
}

function ProjectsStackNavigator({ searchQuery }: { searchQuery?: string }) {
  return (
    <ProjectsStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <ProjectsStack.Screen name="ProjectsList">
        {(props) => <ProjectsScreen {...props} searchQuery={searchQuery || ""} />}
      </ProjectsStack.Screen>
      <ProjectsStack.Screen
        name="Auth"
        component={AuthScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="Paywall"
        component={PaywallScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="FolderView"
        component={FolderViewScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="ProjectDetail"
        component={ProjectDetailScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="Takes"
        component={TakesScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="TakeDetail"
        component={TakeDetailScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="ImportVideo"
        component={ImportVideoScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="AIWriterSelection"
        component={AIWriterSelectionScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="AIVoiceInput"
        component={AIVoiceInputScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="AIScriptLoading"
        component={AIScriptLoadingScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="AIVideo"
        component={AIVideoScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="AIVideoGeneration"
        component={AIVideoGenerationScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="VideoPlayback"
        component={VideoPlaybackScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="VideoEditor"
        component={VideoEditorScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="SubtitleStyleSelector"
        component={SubtitleStyleSelectorScreen}
        options={{ presentation: 'fullScreenModal', animation: 'none' }}
      />
      <ProjectsStack.Screen
        name="iOS26Demo"
        component={IOS26DemoScreen}
        options={{
          headerShown: true,
          headerLargeTitle: true,
          headerTransparent: true,
          headerBlurEffect: 'dark',
          title: 'iOS 26 Features',
          headerLargeTitleStyle: {
            color: '#FFFFFF',
          },
          headerTintColor: '#007AFF',
        }}
      />
      <ProjectsStack.Screen
        name="LargeHeaderDemo"
        component={LargeHeaderDemoScreen}
        options={{
          headerShown: true,
          headerLargeTitle: true,
          headerTransparent: true,
          headerBlurEffect: 'dark',
          title: 'Media Library',
          headerLargeTitleStyle: {
            color: '#FFFFFF',
          },
          headerTintColor: '#007AFF',
        }}
      />
    </ProjectsStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack.Screen name="Auth" component={AuthScreen} />
      <ProfileStack.Screen name="Paywall" component={PaywallScreen} />
    </ProfileStack.Navigator>
  );
}

// Tab Navigator Component - contains both ProjectsTab and ProfileTab
function TabNavigator({ searchQuery, isDark }: { searchQuery: string; isDark: boolean }) {
  if (supportsNativeBottomTabs) {
    // Native iOS 26+ bottom tabs
    return (
      <NativeTab.Navigator
        screenOptions={{
          tabBarActiveTintColor: "#007AFF",
        }}
      >
        <NativeTab.Screen
          name="ProjectsTab"
          options={{
            title: "Projects",
            tabBarIcon: ({ focused }: { focused: boolean }) => ({ sfSymbol: "square.grid.2x2" }),
          }}
        >
          {(props: any) => <ProjectsStackNavigator {...props} searchQuery={searchQuery} />}
        </NativeTab.Screen>
        <NativeTab.Screen
          name="ProfileTab"
          component={ProfileStackNavigator}
          options={{
            title: "Profile",
            tabBarIcon: ({ focused }: { focused: boolean }) => ({ sfSymbol: "person.circle" }),
          }}
        />
      </NativeTab.Navigator>
    );
  }

  // Standard React Navigation tabs for iOS 18
  return (
    <StandardTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: isDark ? "#8E8E93" : "#999999",
        tabBarStyle: {
          backgroundColor: isDark ? "rgba(0, 0, 0, 0.9)" : "rgba(255, 255, 255, 0.9)",
          borderTopColor: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
          position: 'absolute',
        },
        tabBarBackground: () => (
          <BlurView
            intensity={80}
            tint={isDark ? "dark" : "light"}
            style={{ flex: 1 }}
          />
        ),
        headerShown: false,
      }}
    >
      <StandardTab.Screen
        name="ProjectsTab"
        options={{
          title: "Projects",
          tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => (
            <LayoutGrid size={size} color={color} strokeWidth={2} fill={focused ? color : "none"} />
          ),
        }}
      >
        {(props: any) => <ProjectsStackNavigator {...props} searchQuery={searchQuery} />}
      </StandardTab.Screen>
      <StandardTab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          title: "Profile",
          tabBarIcon: ({ focused, color, size }: { focused: boolean; color: string; size: number }) => (
            <User size={size} color={color} strokeWidth={2} fill={focused ? color : "none"} />
          ),
        }}
      />
    </StandardTab.Navigator>
  );
}

export default function App() {
  // Detect system color scheme
  const systemColorScheme = useColorScheme();
  const colorScheme = usePreferencesStore((s) => s.colorScheme);
  const setEffectiveColorScheme = usePreferencesStore((s) => s.setEffectiveColorScheme);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);

  // Auth state
  const initializeAuth = useAuthStore((s) => s.initialize);
  const isAuthInitialized = useAuthStore((s) => s.isInitialized);

  // Onboarding state - subscribe to changes so reset works immediately
  const hasSeenOnboarding = useOnboardingStore((s) => s.hasSeenOnboarding);

  // Update showOnboarding whenever hasSeenOnboarding changes
  const [showOnboarding, setShowOnboarding] = React.useState(!hasSeenOnboarding);

  // Track if app is ready
  const [appIsReady, setAppIsReady] = React.useState(false);

  // Track splash screen completion
  const [splashComplete, setSplashComplete] = React.useState(false);

  // Sync showOnboarding with store state (for reset functionality)
  useEffect(() => {
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, [hasSeenOnboarding]);

  // Hide splash screen once app is ready
  useEffect(() => {
    if (appIsReady) {
      SplashScreen.hideAsync().catch(() => {
        // Silently catch errors (splash screen may have already been hidden)
      });
    }
  }, [appIsReady]);

  // Initialize database and auth
  useEffect(() => {
    async function initialize() {
      try {
        console.log('🚀 Initializing app...');
        
        // Initialize database
        await initializeDatabase();
        console.log('✅ Database initialized');
        
        // Initialize auth state (check for existing session)
        await initializeAuth();
        console.log('✅ Auth initialized');
        
        setAppIsReady(true);
      } catch (error) {
        console.error('❌ Error initializing app:', error);
        // Still mark app as ready to prevent infinite loading
        setAppIsReady(true);
      }
    }

    initialize();
  }, [initializeAuth]);

  // Search state for Projects screen
  const [searchQuery, setSearchQuery] = React.useState("");

  // Update effective color scheme based on user preference and system setting
  useEffect(() => {
    if (colorScheme === "auto") {
      // Follow system appearance
      setEffectiveColorScheme(systemColorScheme === "dark" ? "dark" : "light");
    } else {
      // Use user's manual choice
      setEffectiveColorScheme(colorScheme);
    }
  }, [systemColorScheme, colorScheme, setEffectiveColorScheme]);

  // Dynamic theme based on effective color scheme
  const isDark = effectiveColorScheme === "dark";

  // Memoize theme to ensure it updates when color scheme changes
  const theme = React.useMemo(() => ({
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      primary: "#007AFF", // iOS Blue
      background: isDark ? "#000000" : "#FFFFFF",
      card: isDark ? "#000000" : "#FFFFFF",
      text: isDark ? "#FFFFFF" : "#000000",
      border: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)",
    },
  }), [isDark]);

  // Show animated splash screen while initializing or if splash not complete
  if (!appIsReady || !isAuthInitialized || !splashComplete) {
    return (
      <GestureHandlerRootView className="flex-1">
        <SafeAreaProvider>
          <AnimatedSplashScreen onComplete={() => setSplashComplete(true)} />
          <StatusBar style="light" />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  // Show onboarding if user hasn't seen it
  if (showOnboarding) {
    return (
      <GestureHandlerRootView className="flex-1">
        <SafeAreaProvider>
          <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
          <StatusBar style="light" />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <NavigationContainer theme={theme}>
            <RootStack.Navigator
              screenOptions={{
                headerShown: false,
                presentation: 'card',
                animation: 'default',
              }}
            >
              {/* Main Tab Navigator */}
              <RootStack.Screen name="MainTabs">
                {() => <TabNavigator searchQuery={searchQuery} isDark={isDark} />}
              </RootStack.Screen>

              {/* Full-screen modal screens that should hide the tab bar */}
              <RootStack.Screen
                name="Record"
                component={RecordScreen}
                options={{
                  presentation: 'fullScreenModal',
                  animation: 'slide_from_bottom',
                }}
              />
              <RootStack.Screen
                name="NewScript"
                component={NewScriptScreen}
                options={{
                  presentation: 'fullScreenModal',
                  animation: 'slide_from_bottom',
                }}
              />
              <RootStack.Screen
                name="AIScriptLoading"
                component={AIScriptLoadingScreen}
                options={{
                  presentation: 'fullScreenModal',
                  animation: 'none',
                }}
              />
            </RootStack.Navigator>
            <StatusBar style={isDark ? "light" : "dark"} />
          </NavigationContainer>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

