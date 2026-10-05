import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = PropsWithChildren<{
  /**
   * `header`: screen sits under a native (large-title) header — the scroll view adjusts insets.
   * `bare`: no header; pad for the safe area ourselves (auth screens).
   */
  mode?: 'header' | 'bare';
  /** Pinned under the scroll content, above the home indicator (primary actions). */
  footer?: ReactNode;
  refreshControl?: ScrollViewProps['refreshControl'];
}>;

export function Screen({ children, mode = 'header', footer, refreshControl }: ScreenProps) {
  const theme = useTheme();
  const scroll = (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior={mode === 'header' ? 'automatic' : 'never'}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      refreshControl={refreshControl}>
      {children}
    </ScrollView>
  );

  const body = (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll}
      {footer ? (
        <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.separator }]}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );

  if (mode === 'header') {
    return (
      <SafeAreaView
        edges={footer ? ['bottom'] : []}
        style={[styles.flex, { backgroundColor: theme.background }]}>
        {body}
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.flex, { backgroundColor: theme.background }]}>
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: Spacing.lg, gap: Spacing.xl },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
});
