import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useTheme } from '@/hooks/use-theme';

/** SF Symbols on iOS, Material Symbols on Android. */
export type IconName = { ios: SymbolViewProps['name'] & string; android: string };

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  weight?: SymbolViewProps['weight'];
};

export function Icon({ name, size = 20, color, weight }: IconProps) {
  const theme = useTheme();
  return (
    <SymbolView
      name={name as SymbolViewProps['name']}
      size={size}
      tintColor={color ?? theme.text}
      weight={weight}
      style={{ width: size, height: size }}
    />
  );
}

/** Shared icon vocabulary so the same concept always uses the same glyph. */
export const Icons = {
  car: { ios: 'car.fill', android: 'directions_car' },
  taxi: { ios: 'car.side.fill', android: 'local_taxi' },
  person: { ios: 'person.fill', android: 'person' },
  people: { ios: 'person.2.fill', android: 'group' },
  calendar: { ios: 'calendar', android: 'calendar_month' },
  clock: { ios: 'clock', android: 'schedule' },
  repeat: { ios: 'repeat', android: 'repeat' },
  leaf: { ios: 'leaf.fill', android: 'eco' },
  lira: { ios: 'turkishlirasign.circle.fill', android: 'payments' },
  star: { ios: 'star.fill', android: 'star' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  checkmark: { ios: 'checkmark', android: 'check' },
  plus: { ios: 'plus', android: 'add' },
  minus: { ios: 'minus', android: 'remove' },
  pin: { ios: 'mappin.circle.fill', android: 'location_on' },
  campus: { ios: 'building.columns.fill', android: 'account_balance' },
  shield: { ios: 'checkmark.shield.fill', android: 'verified_user' },
  womenOnly: { ios: 'figure.stand.dress', android: 'woman' },
  more: { ios: 'ellipsis.circle', android: 'more_vert' },
  flag: { ios: 'flag.fill', android: 'flag' },
  block: { ios: 'hand.raised.fill', android: 'block' },
  doc: { ios: 'doc.text', android: 'description' },
  lock: { ios: 'lock.fill', android: 'lock' },
  envelope: { ios: 'envelope.fill', android: 'mail' },
  signOut: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout' },
  trash: { ios: 'trash', android: 'delete' },
  info: { ios: 'info.circle', android: 'info' },
  phone: { ios: 'phone.fill', android: 'call' },
  chat: { ios: 'bubble.left.and.bubble.right.fill', android: 'forum' },
  route: { ios: 'point.topleft.down.to.point.bottomright.curvepath', android: 'route' },
} as const satisfies Record<string, IconName>;
