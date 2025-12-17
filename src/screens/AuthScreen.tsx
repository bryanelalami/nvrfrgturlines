import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
  Image,
} from "react-native";
import { BlurView } from "expo-blur";
import { Mail, Lock, ArrowRight, Eye, EyeOff, User } from "lucide-react-native";
import { LiquidGlassTheme, glassStyle } from "../theme/liquidGlass";
import { useAuthStore } from "../state/auth";
import { useNavigation } from "@react-navigation/native";

type AuthMode = "signin" | "signup";

interface AuthFormState {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface AuthScreenProps {
  onAuthSuccess?: (email: string) => void;
  onSignUpClick?: () => void;
}

export default function AuthScreen({ onAuthSuccess, onSignUpClick }: AuthScreenProps) {
  const navigation = useNavigation();
  const { login, register, isLoading, error, clearError } = useAuthStore();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formState, setFormState] = useState<AuthFormState>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleNameChange = (text: string) => {
    setFormState((prev) => ({ ...prev, name: text }));
    clearError();
  };

  const handleEmailChange = (text: string) => {
    setFormState((prev) => ({ ...prev, email: text }));
    clearError();
  };

  const handlePasswordChange = (text: string) => {
    setFormState((prev) => ({ ...prev, password: text }));
    clearError();
  };

  const handleConfirmPasswordChange = (text: string) => {
    setFormState((prev) => ({ ...prev, confirmPassword: text }));
    clearError();
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleAuth = async () => {
    try {
      // Validate inputs
      if (!formState.email || !validateEmail(formState.email)) {
        throw new Error("Please enter a valid email");
      }

      if (!formState.password || formState.password.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }

      if (mode === "signup") {
        if (!formState.name || formState.name.trim().length < 2) {
          throw new Error("Please enter your name");
        }
        
        if (formState.password !== formState.confirmPassword) {
          throw new Error("Passwords do not match");
        }

        // Register new user
        await register(formState.email, formState.password, formState.name);
      } else {
        // Login existing user
        await login(formState.email, formState.password);
      }

      // Success - navigate back or call callback
      onAuthSuccess?.(formState.email);
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      // Error is already set in the store
      console.error('Auth error:', error);
    }
  };

  const toggleMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setFormState({ name: "", email: "", password: "", confirmPassword: "" });
    clearError();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: LiquidGlassTheme.colors.background.primary }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={true}
        >
          <View style={{ flex: 1, paddingHorizontal: 20 }}>
            {/* Top Section - Hero */}
            <View style={{ marginTop: 20, marginBottom: 16 }}>
              {/* Mascot Image */}
              <Image
                source={require("../../assets/icon-1763075455155.png")}
                style={{
                  width: 100,
                  height: 100,
                  resizeMode: "contain",
                  marginBottom: 16,
                  alignSelf: "flex-start",
                }}
              />

              <Text
                style={{
                  fontSize: LiquidGlassTheme.typography.sizes["2xl"],
                  fontWeight: "700",
                  color: LiquidGlassTheme.colors.text.primary,
                  marginBottom: 8,
                  lineHeight: 34,
                }}
              >
                {mode === "signin" ? "Welcome Back" : "Create Account"}
              </Text>

              <Text
                style={{
                  fontSize: LiquidGlassTheme.typography.sizes.sm,
                  color: LiquidGlassTheme.colors.text.secondary,
                  lineHeight: 20,
                }}
              >
                {mode === "signin"
                  ? "Sign in to continue creating amazing videos"
                  : "Join us to start creating professional videos"}
              </Text>
            </View>

            {/* Form Section */}
            <View style={{ marginBottom: 20 }}>
              {/* Name Field - Only in Sign Up Mode */}
              {mode === "signup" && (
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: LiquidGlassTheme.typography.sizes.sm,
                      fontWeight: "600",
                      color: LiquidGlassTheme.colors.text.secondary,
                      marginBottom: 10,
                    }}
                  >
                    Name
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: LiquidGlassTheme.colors.glass.light,
                      borderWidth: 1,
                      borderColor: LiquidGlassTheme.colors.border.subtle,
                      borderRadius: LiquidGlassTheme.borderRadius.lg,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                    }}
                  >
                    <User
                      size={20}
                      color={LiquidGlassTheme.colors.text.tertiary}
                      style={{ marginRight: 12 }}
                    />
                    <TextInput
                      style={{
                        flex: 1,
                        fontSize: LiquidGlassTheme.typography.sizes.base,
                        color: LiquidGlassTheme.colors.text.primary,
                      }}
                      placeholder="Your name"
                      placeholderTextColor={LiquidGlassTheme.colors.text.quaternary}
                      value={formState.name}
                      onChangeText={handleNameChange}
                      autoCapitalize="words"
                      editable={!isLoading}
                    />
                  </View>
                </View>
              )}

              {/* Email Field */}
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: LiquidGlassTheme.typography.sizes.sm,
                    fontWeight: "600",
                    color: LiquidGlassTheme.colors.text.secondary,
                    marginBottom: 10,
                  }}
                >
                  Email
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: LiquidGlassTheme.colors.glass.light,
                    borderWidth: 1,
                    borderColor: LiquidGlassTheme.colors.border.subtle,
                    borderRadius: LiquidGlassTheme.borderRadius.lg,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                  }}
                >
                  <Mail
                    size={20}
                    color={LiquidGlassTheme.colors.text.tertiary}
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    style={{
                      flex: 1,
                      fontSize: LiquidGlassTheme.typography.sizes.base,
                      color: LiquidGlassTheme.colors.text.primary,
                    }}
                    placeholder="your@email.com"
                    placeholderTextColor={LiquidGlassTheme.colors.text.quaternary}
                    value={formState.email}
                    onChangeText={handleEmailChange}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Password Field */}
              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: LiquidGlassTheme.typography.sizes.sm,
                    fontWeight: "600",
                    color: LiquidGlassTheme.colors.text.secondary,
                    marginBottom: 10,
                  }}
                >
                  Password
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: LiquidGlassTheme.colors.glass.light,
                    borderWidth: 1,
                    borderColor: LiquidGlassTheme.colors.border.subtle,
                    borderRadius: LiquidGlassTheme.borderRadius.lg,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                  }}
                >
                  <Lock
                    size={20}
                    color={LiquidGlassTheme.colors.text.tertiary}
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    style={{
                      flex: 1,
                      fontSize: LiquidGlassTheme.typography.sizes.base,
                      color: LiquidGlassTheme.colors.text.primary,
                    }}
                    placeholder="••••••••"
                    placeholderTextColor={LiquidGlassTheme.colors.text.quaternary}
                    value={formState.password}
                    onChangeText={handlePasswordChange}
                    secureTextEntry={!showPassword}
                    editable={!isLoading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff
                        size={20}
                        color={LiquidGlassTheme.colors.text.tertiary}
                      />
                    ) : (
                      <Eye size={20} color={LiquidGlassTheme.colors.text.tertiary} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password Field - Only in Sign Up Mode */}
              {mode === "signup" && (
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: LiquidGlassTheme.typography.sizes.sm,
                      fontWeight: "600",
                      color: LiquidGlassTheme.colors.text.secondary,
                      marginBottom: 10,
                    }}
                  >
                    Confirm Password
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: LiquidGlassTheme.colors.glass.light,
                      borderWidth: 1,
                      borderColor: LiquidGlassTheme.colors.border.subtle,
                      borderRadius: LiquidGlassTheme.borderRadius.lg,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                    }}
                  >
                    <Lock
                      size={20}
                      color={LiquidGlassTheme.colors.text.tertiary}
                      style={{ marginRight: 12 }}
                    />
                    <TextInput
                      style={{
                        flex: 1,
                        fontSize: LiquidGlassTheme.typography.sizes.base,
                        color: LiquidGlassTheme.colors.text.primary,
                      }}
                      placeholder="••••••••"
                      placeholderTextColor={LiquidGlassTheme.colors.text.quaternary}
                      value={formState.confirmPassword}
                      onChangeText={handleConfirmPasswordChange}
                      secureTextEntry={!showConfirmPassword}
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? (
                        <EyeOff
                          size={20}
                          color={LiquidGlassTheme.colors.text.tertiary}
                        />
                      ) : (
                        <Eye
                          size={20}
                          color={LiquidGlassTheme.colors.text.tertiary}
                        />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Error Message */}
              {error && (
                <View
                  style={{
                    backgroundColor: `rgba(255, 59, 48, 0.15)`,
                    borderRadius: LiquidGlassTheme.borderRadius.md,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginBottom: 20,
                    borderLeftWidth: 3,
                    borderLeftColor: LiquidGlassTheme.colors.system.red,
                  }}
                >
                  <Text
                    style={{
                      fontSize: LiquidGlassTheme.typography.sizes.sm,
                      color: LiquidGlassTheme.colors.system.red,
                      fontWeight: "500",
                    }}
                  >
                    {error}
                  </Text>
                </View>
              )}

              {/* Auth Button */}
              <TouchableOpacity
                onPress={handleAuth}
                disabled={isLoading}
                style={{
                  backgroundColor: LiquidGlassTheme.colors.accent.blue,
                  borderRadius: LiquidGlassTheme.borderRadius.lg,
                  paddingVertical: 14,
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                  opacity: isLoading ? 0.7 : 1,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator
                    size="small"
                    color={LiquidGlassTheme.colors.text.primary}
                  />
                ) : (
                  <>
                    <Text
                      style={{
                        fontSize: LiquidGlassTheme.typography.sizes.base,
                        fontWeight: "600",
                        color: LiquidGlassTheme.colors.text.primary,
                        marginRight: 8,
                      }}
                    >
                      {mode === "signin" ? "Sign In" : "Create Account"}
                    </Text>
                    <ArrowRight
                      size={18}
                      color={LiquidGlassTheme.colors.text.primary}
                    />
                  </>
                )}
              </TouchableOpacity>

              {/* Toggle Mode - Right below button */}
              <TouchableOpacity
                onPress={toggleMode}
                disabled={isLoading}
                style={{
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: LiquidGlassTheme.typography.sizes.sm,
                    color: LiquidGlassTheme.colors.text.secondary,
                  }}
                >
                  {mode === "signin"
                    ? "Don't have an account? "
                    : "Already have an account? "}
                </Text>
                <Text
                  style={{
                    fontSize: LiquidGlassTheme.typography.sizes.sm,
                    fontWeight: "600",
                    color: LiquidGlassTheme.colors.accent.blue,
                  }}
                >
                  {mode === "signin" ? "Sign Up" : "Sign In"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
