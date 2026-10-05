import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui';
import { hairline, Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SEND = { ios: 'arrow.up', android: 'arrow_upward' } as const;

export function Composer({ onSend, disabled }: { onSend: (text: string) => void; disabled?: boolean }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !disabled;

  const send = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={[styles.bar, { backgroundColor: theme.background, borderTopColor: theme.separator }]}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={t('chat.placeholder')}
        placeholderTextColor={theme.textTertiary}
        selectionColor={theme.primary}
        multiline
        maxLength={1000}
        style={[styles.input, { backgroundColor: theme.surface, color: theme.text }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('chat.send')}
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={send}
        style={[styles.send, { backgroundColor: canSend ? theme.primary : theme.surfaceMuted }]}>
        <Icon name={SEND} size={18} weight="bold" color={canSend ? theme.onPrimary : theme.textTertiary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: hairline,
  },
  input: {
    // No lineHeight: on iOS it inflates multiline inputs.
    fontSize: Type.body.fontSize,
    letterSpacing: Type.body.letterSpacing,
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderRadius: Radius.lg + 4,
    paddingHorizontal: Spacing.lg,
    paddingTop: 10,
    paddingBottom: 10,
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
});
