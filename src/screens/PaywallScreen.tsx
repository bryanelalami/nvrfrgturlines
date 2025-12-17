import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ActivityIndicator, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Video, Wand2, Zap, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { getPackage, purchasePackage, restorePurchases } from '../lib/revenuecatClient';
import { usePreferencesStore } from '../state/preferences';

export default function PaywallScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const systemColorScheme = useColorScheme();
  const userColorScheme = usePreferencesStore((s) => s.colorScheme);
  const effectiveColorScheme = usePreferencesStore((s) => s.effectiveColorScheme);
  const isDark = effectiveColorScheme === 'dark';

  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [isLoading, setIsLoading] = useState(false);
  const [monthlyPrice, setMonthlyPrice] = useState('$5.99');
  const [yearlyPrice, setYearlyPrice] = useState('$49.99');
  const [yearlyMonthlyPrice, setYearlyMonthlyPrice] = useState('$4.17');

  // Load prices from RevenueCat
  useEffect(() => {
    loadPrices();
  }, []);

  const loadPrices = async () => {
    try {
      const monthlyResult = await getPackage('$rc_monthly');
      const yearlyResult = await getPackage('$rc_annual');

      if (monthlyResult.ok && monthlyResult.data?.product?.priceString) {
        setMonthlyPrice(monthlyResult.data.product.priceString);
      }
      if (yearlyResult.ok && yearlyResult.data?.product?.priceString) {
        setYearlyPrice(yearlyResult.data.product.priceString);
        // Calculate monthly equivalent
        const yearlyPriceNum = yearlyResult.data.product.price;
        const monthlyEquivalent = (yearlyPriceNum / 12).toFixed(2);
        setYearlyMonthlyPrice(`$${monthlyEquivalent}`);
      }
    } catch (error) {
      console.log('[PaywallScreen] Error loading prices:', error);
    }
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleSubscribe = async () => {
    if (isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);

    try {
      const packageId = selectedPlan === 'monthly' ? '$rc_monthly' : '$rc_annual';
      const packageResult = await getPackage(packageId);

      if (packageResult.ok && packageResult.data) {
        const purchaseResult = await purchasePackage(packageResult.data);

        if (purchaseResult.ok) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          console.log('[PaywallScreen] Purchase successful!');
          navigation.goBack();
        } else {
          console.log('[PaywallScreen] Purchase failed:', purchaseResult.reason);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
      }
    } catch (error: any) {
      console.log('[PaywallScreen] Purchase error:', error);
      if (!error.userCancelled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlanSelect = (plan: 'monthly' | 'yearly') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPlan(plan);
  };

  const handleRestore = async () => {
    if (isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoading(true);

    try {
      const result = await restorePurchases();
      if (result.ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        console.log('[PaywallScreen] Restore successful!');
        navigation.goBack();
      } else {
        console.log('[PaywallScreen] Restore failed:', result.reason);
      }
    } catch (error) {
      console.log('[PaywallScreen] Restore error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  // Theme colors
  const bgColor = isDark ? '#000000' : '#FFFFFF';
  const textPrimary = isDark ? '#FFFFFF' : '#000000';
  const textSecondary = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';
  const iconBgColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
  const cardBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';
  const cardBgSelected = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const cardBorderSelected = '#F97316'; // Orange
  const orangeColor = '#F97316';

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      {/* Close Button */}
      <View
        style={{
          position: 'absolute',
          top: insets.top + 16,
          right: 20,
          zIndex: 100,
        }}
      >
        <Pressable
          onPress={handleClose}
          disabled={isLoading}
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed || isLoading ? 0.6 : 1,
          })}
        >
          <X size={24} color={textPrimary} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={{ flex: 1, justifyContent: 'space-between', paddingTop: insets.top + 50, paddingBottom: insets.bottom + 20 }}>
        {/* Top Section: Icon + Title + Features */}
        <View>
          {/* App Icon */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 24,
                backgroundColor: isDark ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Video size={50} color={orangeColor} strokeWidth={2.5} />
            </View>
          </View>

          {/* Title */}
          <Text
            style={{
              fontSize: 32,
              fontWeight: '700',
              color: textPrimary,
              textAlign: 'center',
              marginBottom: 8,
            }}
          >
            Upgrade to LyricCue Pro
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: textSecondary,
              textAlign: 'center',
              marginBottom: 32,
            }}
          >
            Max out LyricCue's capabilities
          </Text>

          {/* Features List */}
          <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
            {/* Feature 1 */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(255, 204, 0, 0.15)' : 'rgba(255, 204, 0, 0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 14,
                }}
              >
                <Sparkles size={22} color="#FFCC00" strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: '600',
                    color: textPrimary,
                    marginBottom: 2,
                  }}
                >
                  Unlimited Videos
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: textSecondary,
                    lineHeight: 18,
                  }}
                >
                  Record unlimited teleprompter videos
                </Text>
              </View>
            </View>

            {/* Feature 2 */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(255, 69, 58, 0.15)' : 'rgba(255, 69, 58, 0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 14,
                }}
              >
                <Wand2 size={22} color="#FF453A" strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: '600',
                    color: textPrimary,
                    marginBottom: 2,
                  }}
                >
                  AI Script Generator
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: textSecondary,
                    lineHeight: 18,
                  }}
                >
                  AI-powered voice input scripts
                </Text>
              </View>
            </View>

            {/* Feature 3 */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(0, 122, 255, 0.15)' : 'rgba(0, 122, 255, 0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 14,
                }}
              >
                <Zap size={22} color="#007AFF" strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: '600',
                    color: textPrimary,
                    marginBottom: 2,
                  }}
                >
                  Premium AI Avatars
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: textSecondary,
                    lineHeight: 18,
                  }}
                >
                  50+ professional AI avatars
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Section: Pricing + CTA */}
        <View>
          {/* Pricing Plans - Full Width */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20, gap: 12 }}>
            {/* Yearly Plan */}
            <Pressable
              onPress={() => handlePlanSelect('yearly')}
              disabled={isLoading}
              style={({ pressed }) => ({
                opacity: pressed || isLoading ? 0.8 : 1,
              })}
            >
              <View
                style={{
                  backgroundColor: selectedPlan === 'yearly' ? cardBgSelected : cardBg,
                  borderRadius: 16,
                  padding: 18,
                  borderWidth: 2,
                  borderColor: selectedPlan === 'yearly' ? cardBorderSelected : cardBorder,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {/* Left: Checkmark */}
                <View style={{ marginRight: 14 }}>
                  {selectedPlan === 'yearly' ? (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        backgroundColor: orangeColor,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>✓</Text>
                    </View>
                  ) : (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                      }}
                    />
                  )}
                </View>

                {/* Middle: Text Info */}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '600',
                      color: textPrimary,
                      marginBottom: 3,
                    }}
                  >
                    Yearly
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: textSecondary,
                    }}
                  >
                    {yearlyPrice}/year
                  </Text>
                </View>

                {/* Right: Price + Badge */}
                <View style={{ alignItems: 'flex-end' }}>
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 8,
                      backgroundColor: '#34C759',
                      marginBottom: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: '#FFFFFF',
                      }}
                    >
                      Save 30%
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: '700',
                      color: textPrimary,
                    }}
                  >
                    {yearlyMonthlyPrice}
                    <Text style={{ fontSize: 16, fontWeight: '400' }}>/mo</Text>
                  </Text>
                </View>
              </View>
            </Pressable>

            {/* Monthly Plan */}
            <Pressable
              onPress={() => handlePlanSelect('monthly')}
              disabled={isLoading}
              style={({ pressed }) => ({
                opacity: pressed || isLoading ? 0.8 : 1,
              })}
            >
              <View
                style={{
                  backgroundColor: selectedPlan === 'monthly' ? cardBgSelected : cardBg,
                  borderRadius: 16,
                  padding: 18,
                  borderWidth: 2,
                  borderColor: selectedPlan === 'monthly' ? cardBorderSelected : cardBorder,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {/* Left: Checkmark */}
                <View style={{ marginRight: 14 }}>
                  {selectedPlan === 'monthly' ? (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        backgroundColor: orangeColor,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>✓</Text>
                    </View>
                  ) : (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        borderWidth: 2,
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                      }}
                    />
                  )}
                </View>

                {/* Middle: Text Info */}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '600',
                      color: textPrimary,
                      marginBottom: 3,
                    }}
                  >
                    Monthly
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: textSecondary,
                    }}
                  >
                    {(() => {
                      // Calculate yearly cost (monthly price * 12)
                      const monthlyNum = parseFloat(monthlyPrice.replace('$', ''));
                      const yearlyTotal = (monthlyNum * 12).toFixed(2);
                      return `$${yearlyTotal}/year`;
                    })()}
                  </Text>
                </View>

                {/* Right: Price */}
                <View style={{ alignItems: 'flex-end' }}>
                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: '700',
                      color: textPrimary,
                    }}
                  >
                    {monthlyPrice}
                    <Text style={{ fontSize: 16, fontWeight: '400' }}>/mo</Text>
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* Continue Button */}
          <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
            <Pressable
              onPress={handleSubscribe}
              disabled={isLoading}
              style={({ pressed }) => ({
                opacity: pressed || isLoading ? 0.9 : 1,
              })}
            >
              <View
                style={{
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: orangeColor,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: orangeColor,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '700',
                      color: '#FFFFFF',
                    }}
                  >
                    Continue
                  </Text>
                )}
              </View>
            </Pressable>
          </View>

          {/* Fine Print */}
          {selectedPlan === 'yearly' && (
            <Text
              style={{
                fontSize: 12,
                color: textSecondary,
                textAlign: 'center',
                marginBottom: 10,
                paddingHorizontal: 40,
              }}
            >
              Single payment of {yearlyPrice} for 12-months
            </Text>
          )}

          {/* Restore Purchases */}
          <Pressable
            onPress={handleRestore}
            disabled={isLoading}
            style={({ pressed }) => ({
              paddingVertical: 10,
              opacity: pressed || isLoading ? 0.6 : 1,
            })}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: '600',
                color: textSecondary,
                textAlign: 'center',
              }}
            >
              Restore Purchases
            </Text>
          </Pressable>

          {/* Terms */}
          <View style={{ paddingHorizontal: 40, marginTop: 6 }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 15,
                color: textSecondary,
                textAlign: 'center',
              }}
            >
              Auto-renews unless canceled 24h before period ends
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
