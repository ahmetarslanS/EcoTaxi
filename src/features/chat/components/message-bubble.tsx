import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/format';

import type { ChatMessage } from '../api';

type Props = {
  message: ChatMessage;
  isMine: boolean;
  /** First message of a run from the same sender (list is newest-first, so "previous" is older). */
  showName: boolean;
  /** Last message of a run: show the time under it. */
  showTime: boolean;
  onLongPress?: () => void;
};

export function MessageBubble({ message, isMine, showName, showTime, onLongPress }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();

  if (message.kind === 'system') {
    const name = message.sender?.full_name ?? '';
    return (
      <Text variant="footnote" tone="tertiary" style={styles.system}>
        {t(`chat.system.${message.body as 'joined' | 'left' | 'cancelled'}`, { name })}
      </Text>
    );
  }

  return (
    <View style={[styles.row, isMine ? styles.mine : styles.theirs]}>
      {showName && !isMine && message.sender ? (
        <Text variant="caption" tone="secondary" weight="600" style={styles.name}>
          {message.sender.full_name}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="text"
        accessibilityLabel={`${isMine ? t('ride.you') : (message.sender?.full_name ?? '')}: ${message.body}, ${formatTime(message.created_at)}`}
        accessibilityHint={onLongPress ? t('chat.reportMessage') : undefined}
        onLongPress={onLongPress}
        delayLongPress={350}
        style={[
          styles.bubble,
          isMine
            ? { backgroundColor: theme.primary, borderBottomRightRadius: showTime ? 6 : Radius.lg }
            : { backgroundColor: theme.surface, borderBottomLeftRadius: showTime ? 6 : Radius.lg },
          message.pending && { opacity: 0.6 },
        ]}>
        <Text style={{ color: isMine ? theme.onPrimary : theme.text }}>{message.body}</Text>
      </Pressable>
      {showTime ? (
        <Text variant="caption" tone="tertiary" tabular style={styles.time}>
          {formatTime(message.created_at)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { maxWidth: '80%', gap: 2 },
  mine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  name: { marginLeft: Spacing.md, marginTop: Spacing.sm },
  bubble: { borderRadius: Radius.lg, paddingHorizontal: Spacing.md + 2, paddingVertical: Spacing.sm + 1 },
  time: { marginHorizontal: Spacing.sm, marginBottom: Spacing.xs },
  system: { textAlign: 'center', marginVertical: Spacing.sm },
});
