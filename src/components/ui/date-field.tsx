import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, useColorScheme } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import i18n from '@/lib/i18n';
import { formatShortDate, formatTime } from '@/lib/format';

import type { IconName } from './icon';
import { ListRow } from './list';

type DateFieldProps = {
  title: string;
  icon?: IconName;
  mode: 'date' | 'time';
  value: Date;
  onChange: (value: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
};

/** List row with the platform's native picker: compact inline on iOS, dialog on Android. */
export function DateField({ title, icon, mode, value, onChange, minimumDate, maximumDate }: DateFieldProps) {
  const theme = useTheme();
  const scheme = useColorScheme();

  if (Platform.OS === 'ios') {
    return (
      <ListRow
        title={title}
        icon={icon}
        accessory={
          <DateTimePicker
            accessibilityLabel={title}
            value={value}
            mode={mode}
            display="compact"
            minuteInterval={5}
            locale={i18n.language === 'en' ? 'en_GB' : 'tr_TR'}
            accentColor={theme.primary}
            themeVariant={scheme === 'dark' ? 'dark' : 'light'}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onValueChange={(_, date) => onChange(date)}
          />
        }
      />
    );
  }

  return (
    <ListRow
      title={title}
      icon={icon}
      value={mode === 'date' ? formatShortDate(value) : formatTime(value)}
      onPress={() =>
        DateTimePickerAndroid.open({
          value,
          mode,
          is24Hour: true,
          minimumDate,
          maximumDate,
          onValueChange: (_, date) => onChange(date),
        })
      }
    />
  );
}
