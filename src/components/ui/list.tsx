import { Children, Fragment, isValidElement, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { hairline, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, Icons, type IconName } from './icon';
import { Text } from './text';

/** Inset grouped section (iOS Settings style) with optional header/footer text. */
export function ListSection({
  header,
  footer,
  children,
}: PropsWithChildren<{ header?: string; footer?: ReactNode }>) {
  const theme = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.section}>
      {header ? (
        <Text variant="footnote" tone="secondary" weight="500" style={styles.header}>
          {header}
        </Text>
      ) : null}
      <View style={[styles.group, { backgroundColor: theme.surface }]}>
        {rows.map((row, i) => (
          <Fragment key={row.key ?? i}>
            {i > 0 ? <View style={[styles.separator, { backgroundColor: theme.separator }]} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {typeof footer === 'string' ? (
        <Text variant="footnote" tone="secondary" style={styles.footer}>
          {footer}
        </Text>
      ) : (
        footer
      )}
    </View>
  );
}

type ListRowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  iconColor?: string;
  destructive?: boolean;
  /** Shows a chevron and makes the row pressable. */
  onPress?: () => void;
  accessory?: ReactNode;
  disabled?: boolean;
};

export function ListRow({
  title,
  subtitle,
  value,
  icon,
  iconColor,
  destructive,
  onPress,
  accessory,
  disabled,
}: ListRowProps) {
  const theme = useTheme();
  const content = (
    <View style={[styles.row, disabled && { opacity: 0.45 }]}>
      {icon ? (
        <Icon name={icon} size={20} color={destructive ? theme.danger : (iconColor ?? theme.textSecondary)} />
      ) : null}
      <View style={styles.rowText}>
        <Text tone={destructive ? 'danger' : 'primary'}>{title}</Text>
        {subtitle ? (
          <Text variant="footnote" tone="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text tone="secondary" numberOfLines={1} style={styles.value}>
          {value}
        </Text>
      ) : null}
      {accessory}
      {onPress && !accessory ? (
        <Icon name={Icons.chevronRight} size={14} color={theme.textTertiary} weight="semibold" />
      ) : null}
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => pressed && { backgroundColor: theme.surfaceMuted }}>
      {content}
    </Pressable>
  );
}

export function SwitchRow({
  title,
  subtitle,
  icon,
  value,
  onValueChange,
  disabled,
}: Omit<ListRowProps, 'onPress' | 'accessory' | 'value'> & {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={icon}
      disabled={disabled}
      accessory={
        <Switch
          accessibilityLabel={title}
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          trackColor={{ true: theme.primary }}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.sm },
  header: { paddingHorizontal: Spacing.lg },
  footer: { paddingHorizontal: Spacing.lg },
  group: { borderRadius: Radius.md, overflow: 'hidden' },
  separator: { height: hairline, marginLeft: Spacing.lg },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  rowText: { flex: 1, gap: 2 },
  value: { maxWidth: '50%' },
});
