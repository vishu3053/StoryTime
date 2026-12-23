import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

/**
 * Wraps every screen: background color, safe edges and side padding.
 * edges says which sides stay clear of the notch and the home bar.
 * Set dark on purple and night backgrounds to get a white clock and battery.
 */
export function ScreenContainer({
  children,
  scroll = false,
  dark = false,
  background = colors.paper,
  edges = ['top', 'right', 'bottom', 'left'],
  style,
}) {
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: background }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, style]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.content, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
});
