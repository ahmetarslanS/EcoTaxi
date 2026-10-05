import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import i18n from '@/lib/i18n';
import { addDays, formatDay, startOfDay } from '@/lib/format';

/** Next `count` days as compact pills: weekday on top, day number below. */
export function DayStrip({
  selected,
  onSelect,
  count = 7,
}: {
  selected: Date;
  onSelect: (day: Date) => void;
  count?: number;
}) {
  const theme = useTheme();
  const today = startOfDay(new Date());
  const weekday = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : 'tr-TR', { weekday: 'short' });

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {Array.from({ length: count }, (_, i) => {
        const day = addDays(today, i);
        const isSelected = day.getTime() === startOfDay(selected).getTime();
        const top = i === 0 ? i18n.t('common.today') : weekday.format(day);
        return (
          <Pressable
            key={day.toISOString()}
            accessibilityRole="tab"
            accessibilityLabel={formatDay(day)}
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              void Haptics.selectionAsync();
              onSelect(day);
            }}
            style={[styles.pill, { backgroundColor: isSelected ? theme.text : theme.surface }]}>
            <Text
              variant="caption"
              weight="600"
              style={{ color: isSelected ? theme.background : theme.textSecondary }}>
              {top}
            </Text>
            <Text variant="headline" tabular style={{ color: isSelected ? theme.background : theme.text }}>
              {day.getDate()}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.sm },
  pill: {
    width: 56,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: 'center',
    gap: 2,
  },
});
