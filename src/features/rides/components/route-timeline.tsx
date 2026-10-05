import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/format';

/** Departure time + origin → destination, drawn as a vertical route line. */
export function RouteTimeline({
  departureAt,
  originName,
  destinationName,
  large,
}: {
  departureAt: string;
  originName: string;
  destinationName: string;
  large?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.timeColumn}>
        <Text variant={large ? 'title2' : 'headline'} tabular>
          {formatTime(departureAt)}
        </Text>
      </View>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: theme.text }]} />
        <View style={[styles.line, { backgroundColor: theme.separator }]} />
        <View style={[styles.ring, { borderColor: theme.text }]} />
      </View>
      <View style={styles.stops}>
        <Text variant={large ? 'title3' : 'headline'} numberOfLines={1}>
          {originName}
        </Text>
        <Text variant={large ? 'title3' : 'body'} tone={large ? 'primary' : 'secondary'} numberOfLines={1}>
          {destinationName}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: Spacing.md },
  timeColumn: { minWidth: 52 },
  rail: { alignItems: 'center', paddingVertical: 7, width: 10 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  line: { width: 2, flex: 1, minHeight: 14, marginVertical: 3 },
  ring: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  stops: { flex: 1, justifyContent: 'space-between', gap: Spacing.md },
});
