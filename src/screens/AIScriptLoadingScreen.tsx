import React, { useState, useEffect } from "react";
import { View, Text, Pressable, Animated, Easing, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { useLibraryStore } from "../state/library";
import { useNotificationsStore } from "../state/notifications";
import { LyricCueProcessor } from "../services/lyricCueProcessor";
import { usePreferencesStore } from "../state/preferences";
import { searchWeb, formatSearchResultsForAI } from "../api/web-search";

interface AIScriptLoadingScreenProps {
  route: any;
  navigation: any;
}

export default function AIScriptLoadingScreen({ route, navigation }: AIScriptLoadingScreenProps) {
  const insets = useSafeAreaInsets();
  const { scriptType, userInput, sourceLanguage = "en", useLiveData = false } = route.params || {};

  // Theme support
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === "dark";

  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Analyzing your input...");
  const progressAnim = useState(new Animated.Value(0))[0];
  const bounceAnim = useState(new Animated.Value(1))[0];
  const textOpacity = useState(new Animated.Value(1))[0];

  const upsertScript = useLibraryStore((s) => s.upsertScript);
  const addNotification = useNotificationsStore((s) => s.addNotification);

  // Theme-aware colors
  const bgColor = isDark ? "#1C1C1E" : "#F2F2F7";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(255, 255, 255, 0.7)" : "rgba(0, 0, 0, 0.6)";
  const closeButtonBg = isDark ? "rgba(60, 60, 67, 0.6)" : "rgba(120, 120, 128, 0.3)";
  const progressBarBg = isDark ? "rgba(60, 60, 67, 0.3)" : "rgba(120, 120, 128, 0.2)";
  const robotCircleBg = isDark ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.15)";

  useEffect(() => {
    generateScript();
  }, []);

  // Animate text fade when status text changes
  useEffect(() => {
    textOpacity.setValue(0);
    Animated.timing(textOpacity, {
      toValue: 1,
      duration: 400,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [statusText]);

  const generateScript = async () => {
    try {
      // Stage 1: Analyzing (0-30%)
      setStatusText("Analyzing your input...");
      animateProgress(30);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Stage 2: Generating with live data if enabled (30-70%)
      if (useLiveData) {
        setStatusText("🌐 Searching Google for live data...");
      } else {
        setStatusText("Crafting your script...");
      }
      animateProgress(70);

      // Generate script with Gemini (with Google Search grounding if enabled)
      const generatedScript = await generateWithGemini(scriptType, userInput, sourceLanguage, "");

      // Stage 3: Polishing (70-90%)
      setStatusText("Adding final touches...");
      animateProgress(90);
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Stage 4: Complete (90-100%)
      setStatusText("Almost done...");
      animateProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait for 100% animation

      // Generate a short, meaningful title from the script
      const scriptTitle = await generateScriptTitle(generatedScript, userInput);

      // Process and save the script
      const processedScript = LyricCueProcessor.processText({
        raw_text: generatedScript,
        language: sourceLanguage,
        tone: "professional",
        target_duration_seconds: 60,
        reading_speed_wpm: 150,
        features: {
          insert_pauses: true,
          insert_emphasis: true,
        },
      });

      const scriptId = upsertScript(processedScript, {
        title: scriptTitle,
        readingSpeed: 150,
        tone: "professional",
      });

      // Add notification for script generation
      console.log('📝 [AIScriptLoading] Adding notification for script:', scriptTitle);
      addNotification({
        type: 'ai_generation',
        title: 'AI Script Ready',
        message: `Your AI-generated script "${scriptTitle}" is ready to use.`,
        metadata: { scriptId }
      });

      // Wait a moment before navigating to let user see 100%
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Navigate to ProjectDetail screen
      // First reset to MainTabs, then navigate to ProjectDetail within the ProjectsTab stack
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'MainTabs',
            state: {
              routes: [
                {
                  name: 'ProjectsTab',
                  state: {
                    routes: [
                      { name: 'ProjectsList' },
                      { name: 'ProjectDetail', params: { projectId: scriptId } },
                    ],
                  },
                },
              ],
            },
          },
        ],
      });
    } catch (error) {
      console.error("[AIScriptLoading] Error generating script:", error);
      setStatusText("Oops! Something went wrong. Please try again.");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      navigation.goBack();
    }
  };

  const generateWithGemini = async (scriptType: string, userInput: string, language: string, liveDataContext: string = ""): Promise<string> => {
    const apiKey = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY;

    if (!apiKey) {
      console.error("[AIScriptLoading] Missing Gemini API key");
      throw new Error("API key not configured");
    }

    const systemPrompt = getSystemPrompt(scriptType, language, liveDataContext);
    const userPrompt = getUserPrompt(scriptType, userInput, language, liveDataContext);

    console.log("[AIScriptLoading] Generating script with Gemini...");
    console.log("[AIScriptLoading] Script Type:", scriptType);
    console.log("[AIScriptLoading] User Input:", userInput);
    console.log("[AIScriptLoading] Language:", language);
    console.log("[AIScriptLoading] Using Google Search Grounding:", liveDataContext.length > 0 || useLiveData);

    // Build the request body
    const requestBody: any = {
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.8,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 1024,
      },
    };

    // Add Google Search grounding when Live Data is enabled
    if (useLiveData) {
      console.log("[AIScriptLoading] Enabling Google Search grounding...");
      requestBody.tools = [
        {
          googleSearch: {}
        }
      ];
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[AIScriptLoading] Gemini API error:", errorText);
      throw new Error("Failed to generate script");
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    console.log("[AIScriptLoading] Generated script:", generatedText);

    if (!generatedText) {
      throw new Error("No script generated");
    }

    return generatedText;
  };

  const generateScriptTitle = async (scriptContent: string, userInput: string): Promise<string> => {
    // Create a smart fallback title from user input
    const createFallbackTitle = (input: string): string => {
      // Clean and capitalize the user input for a nice title
      const words = input.trim().split(/\s+/).slice(0, 5);
      if (words.length === 0) return "My Script";

      // Capitalize first letter of first word
      words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
      return words.join(' ');
    };

    try {
      const apiKey = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY;
      if (!apiKey) {
        console.error("[AIScriptLoading] Missing Gemini API key for title generation");
        return createFallbackTitle(userInput);
      }

      const requestBody = {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Create a SHORT, catchy title (2-5 words max) for this video script.

Topic the user requested: "${userInput}"

First 300 characters of script: "${scriptContent.substring(0, 300)}"

Requirements:
- Maximum 5 words
- No quotes around the title
- Catchy and memorable
- Reflects the actual content
- Do NOT use generic titles like "AI Generated Script" or "Video Script"

Good examples: "Morning Routine Tips", "Barcelona's Comeback", "Quick Pasta Recipe", "Tech News Update"

Respond with ONLY the title, nothing else:`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topP: 0.9,
          topK: 20,
          maxOutputTokens: 30,
        },
      };

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent",
        {
          method: "POST",
          headers: {
            "x-goog-api-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        console.error("[AIScriptLoading] Title generation API error:", response.status);
        return createFallbackTitle(userInput);
      }

      const data = await response.json();
      const title = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      if (!title || title.toLowerCase().includes('ai generated') || title.toLowerCase().includes('video script')) {
        console.log("[AIScriptLoading] Generated title was generic, using fallback");
        return createFallbackTitle(userInput);
      }

      // Clean up the title - remove quotes, extra whitespace, newlines, etc.
      const cleanedTitle = title
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/\n/g, ' ')
        .replace(/\s+/g, ' ')
        .substring(0, 50);

      console.log("[AIScriptLoading] Generated title:", cleanedTitle);

      return cleanedTitle || createFallbackTitle(userInput);
    } catch (error) {
      console.error("[AIScriptLoading] Error generating title:", error);
      return createFallbackTitle(userInput);
    }
  };

  const getSystemPrompt = (scriptType: string, language: string, liveDataContext: string = ""): string => {
    // Map language codes to language names
    const languageNames: Record<string, string> = {
      en: "English",
      es: "Spanish",
      fr: "French",
      de: "German",
      it: "Italian",
      pt: "Portuguese",
      zh: "Chinese",
      ja: "Japanese",
      ko: "Korean",
      ar: "Arabic",
    };

    const languageName = languageNames[language] || "English";

    const liveDataInstruction = useLiveData
      ? `\n\nIMPORTANT: You have access to Google Search. Use it to find the LATEST, MOST CURRENT information about the topic. Search for recent news, scores, events, statistics, or any relevant real-time data. Include specific details, names, dates, scores, statistics, or facts from your search results to make the script accurate and up-to-date.`
      : "";

    return `You are an expert teleprompter script writer specializing in creating clean, readable scripts for content creators.

CRITICAL RULES:
- Write ONLY the words to be spoken directly to camera
- NO timestamps (like [0:00-0:03] or **[0:00-0:15]**)
- NO stage directions (like "(Video opens with...)" or "**(Video opens...)**")
- NO bold/italic formatting markers (like ** or *)
- NO scene descriptions
- NO technical instructions
- Just pure, natural spoken text that flows smoothly

Your scripts should:
- Be conversational and natural-sounding for reading aloud
- Be optimized for a 30-60 second video
- Start with a strong hook in the first sentence
- Have a clear structure (Hook → Main Content → Call-to-Action)
- Use short, easy-to-read sentences
- Use power words and emotional triggers
- End with a compelling call-to-action${liveDataInstruction}

IMPORTANT: Write the ENTIRE script in ${languageName}. Every word, sentence, and phrase must be in ${languageName}.

OUTPUT FORMAT: Plain text only - just the words to speak, separated by natural sentence breaks.`;
  };

  const getUserPrompt = (scriptType: string, userInput: string, language: string, liveDataContext: string = ""): string => {
    // Map language codes to language names
    const languageNames: Record<string, string> = {
      en: "English",
      es: "Spanish",
      fr: "French",
      de: "German",
      it: "Italian",
      pt: "Portuguese",
      zh: "Chinese",
      ja: "Japanese",
      ko: "Korean",
      ar: "Arabic",
    };

    const languageName = languageNames[language] || "English";

    const liveDataSection = useLiveData
      ? `\n\n🔍 IMPORTANT: Use Google Search to find the LATEST information about this topic RIGHT NOW. Look for:\n- Recent news articles\n- Latest scores or results\n- Current events or updates\n- Recent statistics or data\n- Today's or this week's information\n\nInclude specific facts, names, dates, scores, or details from your search results in the script to make it accurate and current.`
      : "";

    // Use generic prompt for all cases
    return `Create an engaging 45-60 second teleprompter script based on this topic: "${userInput}"

CRITICAL FORMAT RULES:
- Write ONLY the spoken words - no timestamps like [0:00-0:03] or **[0:15-0:30]**
- NO stage directions like "(Video opens with...)" or "**(Video opens...)**"
- NO formatting markers like ** or * for bold/italic
- NO scene descriptions or technical notes
- Just clean, readable text that flows naturally when spoken aloud

The script should:
- Start with an attention-grabbing hook in the first sentence
- Have a clear structure (Hook → Main Content → Call-to-Action)
- Be conversational and natural-sounding for reading while recording
- Use short, easy-to-read sentences
- Be optimized for social media video
- End with a compelling call-to-action

Keep it professional yet engaging.${liveDataSection}

CRITICAL REQUIREMENT: Write the ENTIRE script in ${languageName}. Do not use English or any other language. Every single word must be in ${languageName}.

OUTPUT: Plain text script only - just the words to speak, one sentence after another.`;
  };

  const getScriptTitle = (scriptType: string): string => {
    return "AI Generated Script";
  };

  const animateProgress = (toValue: number) => {
    Animated.timing(progressAnim, {
      toValue,
      duration: 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    // Trigger bounce animation when progress updates
    Animated.sequence([
      Animated.timing(bounceAnim, {
        toValue: 1.15,
        duration: 150,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Update the progress number
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= toValue) {
          clearInterval(interval);
          return toValue;
        }
        return prev + 1;
      });
    }, 1000 / (toValue - progress));

    return () => clearInterval(interval);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: bgColor }}>
      {/* Close Button */}
      <Pressable
        onPress={() => navigation.goBack()}
        className="absolute top-0 right-0 z-10"
        style={{
          top: insets.top + 12,
          right: 16,
          width: 48,
          height: 48,
          backgroundColor: closeButtonBg,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <X size={28} color={textPrimary} />
      </Pressable>

      {/* Centered Content */}
      <View className="flex-1 items-center justify-center px-8">
        {/* App Icon with Bounce Animation - Centered */}
        <Animated.View
          style={{
            width: 160,
            height: 160,
            borderRadius: 40,
            alignItems: "center",
            justifyContent: "center",
            transform: [{ scale: bounceAnim }],
            shadowColor: "#FF6B00",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.4,
            shadowRadius: 20,
            elevation: 16,
            marginBottom: 40,
          }}
        >
          <Image
            source={require("../../assets/icon-1763075455155.png")}
            style={{
              width: 160,
              height: 160,
              borderRadius: 40,
            }}
            resizeMode="cover"
          />
        </Animated.View>

        {/* Progress Percentage */}
        <Text className="text-5xl font-bold mb-6" style={{ color: textPrimary }}>
          {progress}%
        </Text>

        {/* Animated Status Text */}
        <Animated.Text
          className="text-center text-lg mb-8"
          style={{
            color: textSecondary,
            opacity: textOpacity,
            maxWidth: 300,
          }}
        >
          {statusText}
        </Animated.Text>

        {/* Progress Bar */}
        <View
          className="w-full rounded-full overflow-hidden"
          style={{
            height: 8,
            backgroundColor: progressBarBg,
            maxWidth: 300,
          }}
        >
          <Animated.View
            style={{
              height: "100%",
              backgroundColor: "#FF6B00",
              borderRadius: 4,
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
            }}
          />
        </View>
      </View>
    </View>
  );
}
