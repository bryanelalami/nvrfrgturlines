import React, { useEffect } from 'react';
import { View, Image, Text, StyleSheet, Dimensions } from 'react-native';
import { useFonts, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';

const { width } = Dimensions.get('window');

interface AnimatedSplashScreenProps {
  onComplete: () => void;
}

export default function AnimatedSplashScreen({ onComplete }: AnimatedSplashScreenProps) {
  const [fontsLoaded] = useFonts({
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    // Show splash for 1.5 seconds then exit
    const timer = setTimeout(() => {
      onComplete();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* App Icon */}
        <Image
          source={require('../../assets/icon-1763075455155.png')}
          style={styles.icon}
          resizeMode="contain"
        />

        {/* App Name */}
        <Text style={[styles.appName, fontsLoaded && { fontFamily: 'Inter_800ExtraBold' }]}>
          NVRFRGT
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  content: {
    alignItems: 'center',
  },
  icon: {
    width: width * 0.35,
    height: width * 0.35,
    marginBottom: 24,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
