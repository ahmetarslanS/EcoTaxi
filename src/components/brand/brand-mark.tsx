import { StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, Icons } from '../ui/icon';

/** App mark: route glyph on the brand orange. */
export function BrandMark({ size = 56 }: { size?: number }) {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      style={[
        styles.mark,
        { width: size, height: size, borderRadius: size * 0.28, backgroundColor: theme.primary },
      ]}>
      <Icon name={Icons.route} size={size * 0.52} color={theme.onPrimary} weight="semibold" />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { alignItems: 'center', justifyContent: 'center', borderRadius: Radius.lg },
});
