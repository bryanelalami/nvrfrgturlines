/**
 * iOS 26 Liquid Glass Design System
 * Minimalistic, elegant, and inspired by Apple's design philosophy
 */

export const LiquidGlassTheme = {
  // Colors - Minimalistic Apple-inspired palette
  colors: {
    // Backgrounds
    background: {
      primary: "#000000",
      secondary: "#0A0A0A",
      tertiary: "#121212",
    },

    // Glass effects
    glass: {
      light: "rgba(255, 255, 255, 0.08)",
      medium: "rgba(255, 255, 255, 0.12)",
      heavy: "rgba(255, 255, 255, 0.18)",
    },

    // Borders
    border: {
      subtle: "rgba(255, 255, 255, 0.08)",
      medium: "rgba(255, 255, 255, 0.12)",
      strong: "rgba(255, 255, 255, 0.20)",
    },

    // Accent colors
    accent: {
      blue: "#007AFF",
      blueLight: "#4A9EFF",
      blueDark: "#0051D5",
    },

    // Text
    text: {
      primary: "#FFFFFF",
      secondary: "rgba(255, 255, 255, 0.70)",
      tertiary: "rgba(255, 255, 255, 0.50)",
      quaternary: "rgba(255, 255, 255, 0.30)",
    },

    // System colors
    system: {
      red: "#FF3B30",
      green: "#34C759",
      yellow: "#FFCC00",
      orange: "#FF9500",
    },
  },

  // Spacing - Apple's precise spacing system
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
    "4xl": 40,
    "5xl": 48,
  },

  // Border Radius - Smooth, rounded corners
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    full: 9999,
  },

  // Shadows - Subtle depth
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 8,
    },
    glow: {
      shadowColor: "#007AFF",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 6,
    },
  },

  // Blur intensities for frosted glass effect
  blur: {
    light: 20,
    medium: 40,
    heavy: 60,
    ultraHeavy: 80,
  },

  // Typography - SF Pro inspired
  typography: {
    sizes: {
      xs: 11,
      sm: 13,
      base: 15,
      md: 17,
      lg: 20,
      xl: 24,
      "2xl": 28,
      "3xl": 34,
      "4xl": 40,
    },
    weights: {
      regular: "400" as const,
      medium: "500" as const,
      semibold: "600" as const,
      bold: "700" as const,
    },
    lineHeights: {
      tight: 1.2,
      normal: 1.4,
      relaxed: 1.6,
    },
  },

  // Animation durations
  animation: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
};

// Helper functions
export const glassStyle = (opacity: number = 0.1) => ({
  backgroundColor: `rgba(255, 255, 255, ${opacity})`,
  borderColor: `rgba(255, 255, 255, ${opacity + 0.02})`,
  borderWidth: 1,
});

export const applyBlur = (intensity: "light" | "medium" | "heavy" | "ultraHeavy" = "medium") => ({
  blurIntensity: LiquidGlassTheme.blur[intensity],
});
