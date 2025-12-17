// Run this script to reset the onboarding flow
// Usage: node reset-onboarding.js

console.log('To reset the onboarding in your app, add this code to your ProfileScreen:');
console.log('');
console.log('import { useOnboardingStore } from "../state/onboarding";');
console.log('');
console.log('// In your component:');
console.log('const setHasSeenOnboarding = useOnboardingStore((s) => s.setHasSeenOnboarding);');
console.log('');
console.log('// Add a button:');
console.log('<Pressable onPress={() => setHasSeenOnboarding(false)}>');
console.log('  <Text>Reset Onboarding</Text>');
console.log('</Pressable>');
console.log('');
console.log('Or manually clear AsyncStorage in the app by reloading the app after uninstalling.');
