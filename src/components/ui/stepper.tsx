import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, Icons } from './icon';
import { Text } from './text';

export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const theme = useTheme();
  const step = (delta: number) => {
    const next = Math.min(max, Math.max(min, value + delta));
    if (next !== value) {
      void Haptics.selectionAsync();
      onChange(next);
    }
  };
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
      <Pressable
        hitSlop={8}
        disabled={value <= min}
        onPress={() => step(-1)}
        style={[styles.button, { backgroundColor: theme.surfaceMuted, opacity: value <= min ? 0.4 : 1 }]}>
        <Icon name={Icons.minus} size={14} weight="bold" />
      </Pressable>
      <Text variant="headline" tabular style={styles.value}>
        {value}
      </Text>
      <Pressable
        hitSlop={8}
        disabled={value >= max}
        onPress={() => step(1)}
        style={[styles.button, { backgroundColor: theme.surfaceMuted, opacity: value >= max ? 0.4 : 1 }]}>
        <Icon name={Icons.plus} size={14} weight="bold" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  button: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { minWidth: 20, textAlign: 'center' },
});
