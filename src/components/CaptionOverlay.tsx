import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CaptionSegment, CaptionStyle } from "../state/library";
import { getCaptionStyle } from "../constants/captionStyles";

interface CaptionOverlayProps {
  captions?: CaptionSegment[];
  currentTimeMs: number;
  styleId?: string;
  videoWidth: number;
  videoHeight: number;
}

export default function CaptionOverlay({
  captions,
  currentTimeMs,
  styleId,
  videoWidth,
  videoHeight,
}: CaptionOverlayProps) {
  // Get the current caption to display
  const currentCaption = useMemo(() => {
    if (!captions || captions.length === 0) return null;

    return captions.find(
      (caption) => currentTimeMs >= caption.startMs && currentTimeMs <= caption.endMs
    );
  }, [captions, currentTimeMs]);

  // Get the caption style
  const style = useMemo(() => {
    return styleId ? getCaptionStyle(styleId) : getCaptionStyle('bold-blue');
  }, [styleId]);

  if (!currentCaption || !currentCaption.text) {
    return null;
  }

  // Apply text transform
  let displayText = currentCaption.text;
  switch (style.textTransform) {
    case 'uppercase':
      displayText = displayText.toUpperCase();
      break;
    case 'lowercase':
      displayText = displayText.toLowerCase();
      break;
    case 'capitalize':
      displayText = displayText.charAt(0).toUpperCase() + displayText.slice(1);
      break;
  }

  // Position styles
  const positionStyle = {
    top: style.position === 'top' ? 60 : style.position === 'center' ? videoHeight * 0.45 : undefined,
    bottom: style.position === 'bottom' ? 60 : undefined,
  };

  // Create text style
  const textStyle = {
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    textAlign: style.textAlign,
    ...(style.textShadow && {
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: -2, height: 2 },
      textShadowRadius: 4,
    }),
  };

  return (
    <View style={[styles.container, positionStyle]}>
      <View style={styles.captionWrapper}>
        {style.backgroundColor ? (
          <View
            style={[
              styles.background,
              {
                backgroundColor: style.backgroundColor,
                opacity: style.backgroundOpacity || 0.8,
              },
            ]}
          >
            <Text style={[textStyle, { color: style.colors[0] }]}>
              {displayText}
            </Text>
          </View>
        ) : style.colors.length > 1 ? (
          <LinearGradient
            colors={style.colors.length >= 2 ? [style.colors[0] as string, style.colors[1] as string] : ['#3B82F6', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          >
            <Text style={[textStyle, { color: 'transparent' }]}>
              {displayText}
            </Text>
            <View style={StyleSheet.absoluteFill}>
              <Text style={[textStyle, { color: style.colors[0] }]}>
                {displayText}
              </Text>
            </View>
          </LinearGradient>
        ) : (
          <Text style={[textStyle, { color: style.colors[0] }]}>
            {displayText}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  captionWrapper: {
    maxWidth: '90%',
  },
  background: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  gradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
