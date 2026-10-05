import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';
import { Text } from './text';

type Variant = 'primary' | 'secondary' | 'plain' | 'destructive';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: Variant;
  size?: 'large' | 'small';
  icon?: IconName;
  loading?: boolean;
};

export function Button({
  title,
  variant = 'primary',
  size = 'large',
  icon,
  loading,
  disabled,
  onPress,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const background = {
    primary: theme.primary,
    secondary: theme.surfaceMuted,
    plain: 'transparent',
    destructive: theme.surfaceMuted,
  }[variant];
  const foreground = {
    primary: theme.onPrimary,
    secondary: theme.text,
    plain: theme.accentText,
    destructive: theme.danger,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={(e) => {
        if (variant === 'primary') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      style={(state) => [
        styles.base,
        size === 'small' ? styles.small : styles.large,
        { backgroundColor: background, opacity: isDisabled ? 0.45 : state.pressed ? 0.75 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Icon name={icon} size={size === 'small' ? 15 : 18} color={foreground} weight="semibold" />
          ) : null}
          <Text
            variant={size === 'small' ? 'subhead' : 'headline'}
            weight="600"
            style={{ color: foreground }}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  large: { minHeight: 52, paddingHorizontal: Spacing.xl },
  small: { minHeight: 34, paddingHorizontal: Spacing.lg },
  content: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
});
