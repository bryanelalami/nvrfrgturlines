import React, { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, Dimensions, Pressable, NativeSyntheticEvent, NativeScrollEvent } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OutputScript } from "../services/lyricCueProcessor";

interface TeleprompterDisplayProps {
  script: OutputScript;
  isPlaying: boolean;
  activeIndex: number; // current line index from controller
  onRequestSeek: (index: number) => void; // when user taps a line
  bottomOffset?: number; // reserved space for bottom controls
  topOffset?: number; // reserved space for top header
}

const { height: screenHeight } = Dimensions.get("window");

export default function TeleprompterDisplay({ script, isPlaying, activeIndex, onRequestSeek, bottomOffset = 80, topOffset = 64 }: TeleprompterDisplayProps) {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const [linePositions, setLinePositions] = useState<number[]>([]);
  const [isBrowsing, setIsBrowsing] = useState(false);
  const snapTimer = useRef<NodeJS.Timeout | null>(null);

  const primaryHex = script.mood.palette.stops[0]?.hex || "#4B5563"; // mood-based solid
  const useGradient = true; // Always use gradient for liquid glass dark theme

  const clearSnapTimer = () => {
    if (snapTimer.current) {
      clearTimeout(snapTimer.current);
      snapTimer.current = null;
    }
  };

  const startSnapBackTimer = () => {
    clearSnapTimer();
    snapTimer.current = setTimeout(() => {
      if (isBrowsing) {
        scrollToIndex(activeIndex, true);
        setIsBrowsing(false);
      }
    }, 2000);
  };

  const scrollToIndex = (index: number, animated: boolean) => {
    const y = Math.max(0, (linePositions[index] || 0) - screenHeight * 0.33);
    scrollViewRef.current?.scrollTo({ y, animated });
  };

  // Keep focused on active index while not browsing
  useEffect(() => {
    if (!isBrowsing && linePositions.length > 0) {
      scrollToIndex(activeIndex, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, linePositions.length, isBrowsing]);

  const handleLineLayout = (index: number, y: number) => {
    setLinePositions((prev) => {
      const next = [...prev];
      next[index] = y;
      return next;
    });
  };

  const onScrollBeginDrag = () => {
    setIsBrowsing(true);
    clearSnapTimer();
  };

  const onScroll = (_e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isBrowsing) startSnapBackTimer();
  };

  const onScrollEndDrag = () => startSnapBackTimer();
  const onMomentumScrollEnd = () => startSnapBackTimer();

  const renderLine = (text: string, index: number) => {
    const isHighlighted = index <= activeIndex && index >= activeIndex - 2; // last 3 read lines
    const colorClass = isHighlighted ? "text-white" : "text-black";
    const sizeClass = isHighlighted ? "text-[32px] leading-9 font-semibold" : "text-2xl leading-8";

    return (
      <Pressable
        key={`l-${index}`}
        className="px-6 mb-7"
        onPress={() => onRequestSeek(index)}
        onLayout={(e) => handleLineLayout(index, e.nativeEvent.layout.y)}
      >
        <Text
          className={`text-center ${colorClass} ${sizeClass}`}
          style={{
            textShadowColor: isHighlighted ? "rgba(0,0,0,0.3)" : "transparent",
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: isHighlighted ? 1.5 : 0,
          }}
        >
          {text}
        </Text>
      </Pressable>
    );
  };

  const Content = (
    <View className="flex-1" style={{ paddingTop: insets.top + topOffset, paddingBottom: insets.bottom + bottomOffset }}>
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
        contentContainerStyle={{ paddingVertical: screenHeight / 4, minHeight: screenHeight * 2 }}
        onScrollBeginDrag={onScrollBeginDrag}
        onScroll={onScroll}
        onScrollEndDrag={onScrollEndDrag}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
      >
        {script.script.map((l, i) => renderLine(l.text, i))}
      </ScrollView>

      {/* Top/Bottom fades for readability, using mood color */}
      <LinearGradient
        pointerEvents="none"
        colors={[primaryHex + "00", primaryHex] as [string, string]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 80 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[primaryHex, primaryHex + "00"] as [string, string]}
        style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120 }}
      />
    </View>
  );

  return (
    <View className="flex-1">
      {useGradient ? (
        <LinearGradient
          colors={script.mood.palette.stops.map((s) => s.hex) as [string, string, ...string[]]}
          style={{ flex: 1 }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {Content}
        </LinearGradient>
      ) : (
        <View style={{ flex: 1, backgroundColor: primaryHex }}>{Content}</View>
      )}
    </View>
  );
}
