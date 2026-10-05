import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  Button,
  Chip,
  DateField,
  FormMessage,
  Icons,
  ListRow,
  ListSection,
  Screen,
  SegmentedControl,
  Stepper,
  SwitchRow,
  Text,
} from '@/components/ui';
import { Spacing, Type } from '@/constants/theme';
import { askForPushInContext } from '@/features/notifications/primer';
import { usePlaces } from '@/features/places/api';
import { PlacePicker } from '@/features/places/components/place-picker';
import { useMyProfile } from '@/features/profile/api';
import { perPersonFare, useCreateRide } from '@/features/rides/api';
import {
  buildCreateRideInput,
  initialCreateRideForm,
  isoWeekday,
  parseFare,
  withDate,
  withTime,
  type CreateRideErrors,
  type CreateRideForm,
} from '@/features/rides/create-form';
import { useTheme } from '@/hooks/use-theme';
import { addDays, formatNumber, weekdayNames } from '@/lib/format';
import { dbErrorKey } from '@/lib/db-errors';
import { useErrorText } from '@/lib/i18n/use-error-text';

export default function CreateRideScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const errorText = useErrorText();
  const places = usePlaces();
  const profile = useMyProfile();
  const createRide = useCreateRide();
  const [form, setForm] = useState<CreateRideForm>(() => initialCreateRideForm());
  const [errors, setErrors] = useState<CreateRideErrors>({});
  const [pickerOpen, setPickerOpen] = useState(false);

  const campus = places.data?.find((p) => p.is_campus);
  const canWomenOnly = profile.data?.gender === 'female';
  const fare = parseFare(form.fare);
  const share = typeof fare === 'number' ? perPersonFare(fare, form.capacity) : null;
  const update = (patch: Partial<CreateRideForm>) => setForm((f) => ({ ...f, ...patch }));

  const placeRow = (
    <ListRow
      key="place"
      title={form.place?.name ?? t('create.selectPlace')}
      subtitle={form.direction === 'to_campus' ? t('create.from') : t('create.to')}
      icon={Icons.pin}
      iconColor={errors.place ? theme.danger : undefined}
      onPress={() => setPickerOpen(true)}
    />
  );
  const campusRow = (
    <ListRow
      key="campus"
      title={campus?.name ?? '…'}
      subtitle={form.direction === 'to_campus' ? t('create.to') : t('create.from')}
      icon={Icons.campus}
    />
  );

  function publish() {
    const result = buildCreateRideInput(form, campus);
    setErrors(result.errors ?? {});
    if (!result.input) return;
    createRide.mutate(result.input, {
      onSuccess: (rideId) => {
        setForm(initialCreateRideForm());
        router.push({ pathname: '/ride/[id]', params: { id: rideId } });
        void askForPushInContext();
      },
    });
  }

  const firstError = errors.place ?? errors.departureAt ?? errors.weekdays ?? errors.fare;

  return (
    <Screen
      footer={
        <>
          <FormMessage
            message={
              errorText(firstError) ??
              (createRide.error ? errorText(dbErrorKey(createRide.error)) : undefined)
            }
          />
          <Button title={t('create.publish')} loading={createRide.isPending} onPress={publish} />
        </>
      }>
      <SegmentedControl
        value={form.direction}
        onChange={(direction) => update({ direction })}
        options={[
          { value: 'to_campus', label: t('explore.toCampus') },
          { value: 'from_campus', label: t('explore.fromCampus') },
        ]}
      />

      <ListSection>
        {form.direction === 'to_campus' ? [placeRow, campusRow] : [campusRow, placeRow]}
      </ListSection>

      <ListSection header={t('create.departure')} footer={errorText(errors.departureAt)}>
        <DateField
          title={t('create.date')}
          icon={Icons.calendar}
          mode="date"
          value={form.departureAt}
          minimumDate={new Date()}
          maximumDate={addDays(new Date(), 60)}
          onChange={(date) => {
            const departureAt = withDate(form.departureAt, date);
            update({ departureAt, weekdays: form.repeat ? form.weekdays : [isoWeekday(departureAt)] });
          }}
        />
        <DateField
          title={t('create.time')}
          icon={Icons.clock}
          mode="time"
          value={form.departureAt}
          onChange={(time) => update({ departureAt: withTime(form.departureAt, time) })}
        />
      </ListSection>

      <View style={styles.group}>
        <Text variant="footnote" tone="secondary" weight="500" style={styles.groupLabel}>
          {t('create.type')}
        </Text>
        <SegmentedControl
          value={form.type}
          // A taxi seats four people including the organiser.
          onChange={(type) =>
            update({ type, capacity: type === 'taxi_share' ? Math.min(form.capacity, 4) : form.capacity })
          }
          options={[
            { value: 'taxi_share', label: t('ride.taxiShare') },
            { value: 'carpool', label: t('ride.carpool') },
          ]}
        />
      </View>

      <ListSection
        footer={
          form.type === 'carpool'
            ? t('create.carpoolFreeHint')
            : share != null
              ? t('create.fareHint', { count: form.capacity, amount: formatNumber(share) })
              : undefined
        }>
        <ListRow
          title={t('create.seats')}
          subtitle={t('create.seatsHint')}
          icon={Icons.people}
          accessory={
            <Stepper
              label={t('create.seats')}
              value={form.capacity}
              min={2}
              max={form.type === 'taxi_share' ? 4 : 8}
              onChange={(capacity) => update({ capacity })}
            />
          }
        />
        {form.type === 'taxi_share' ? (
          <ListRow
            title={t('create.fare')}
            icon={Icons.lira}
            accessory={
              <TextInput
                accessibilityLabel={t('create.fare')}
                value={form.fare}
                onChangeText={(fareText) => update({ fare: fareText })}
                placeholder={t('create.farePlaceholder')}
                placeholderTextColor={theme.textTertiary}
                keyboardType="decimal-pad"
                maxLength={7}
                style={[styles.inlineInput, { color: errors.fare ? theme.danger : theme.text }]}
              />
            }
          />
        ) : null}
      </ListSection>

      <ListSection footer={canWomenOnly ? t('create.womenOnlyHint') : t('create.womenOnlyLocked')}>
        <SwitchRow
          title={t('create.womenOnly')}
          icon={Icons.womenOnly}
          value={form.womenOnly && canWomenOnly}
          disabled={!canWomenOnly}
          onValueChange={(womenOnly) => update({ womenOnly })}
        />
      </ListSection>

      <ListSection footer={form.repeat ? t('create.repeatHint') : undefined}>
        <SwitchRow
          title={t('create.repeat')}
          icon={Icons.repeat}
          value={form.repeat}
          onValueChange={(repeat) => update({ repeat })}
        />
        {form.repeat ? (
          <View key="weekdays" style={styles.weekdays}>
            {weekdayNames().map((name, i) => {
              const day = i + 1;
              const selected = form.weekdays.includes(day);
              return (
                <Chip
                  key={day}
                  label={name}
                  selected={selected}
                  onPress={() =>
                    update({
                      weekdays: selected ? form.weekdays.filter((d) => d !== day) : [...form.weekdays, day],
                    })
                  }
                />
              );
            })}
          </View>
        ) : null}
        {form.repeat ? (
          <DateField
            key="until"
            title={t('create.repeatUntil')}
            icon={Icons.calendar}
            mode="date"
            value={form.repeatUntil}
            minimumDate={form.departureAt}
            maximumDate={addDays(form.departureAt, 120)}
            onChange={(repeatUntil) => update({ repeatUntil })}
          />
        ) : null}
      </ListSection>

      <ListSection header={t('create.notes')}>
        <TextInput
          accessibilityLabel={t('create.notes')}
          value={form.notes}
          onChangeText={(notes) => update({ notes })}
          placeholder={t('create.notesPlaceholder')}
          placeholderTextColor={theme.textTertiary}
          multiline
          maxLength={500}
          style={[styles.notes, { color: theme.text }]}
        />
      </ListSection>

      <PlacePicker
        visible={pickerOpen}
        places={places.data ?? []}
        selectedId={form.place?.id}
        onSelect={(place) => update({ place })}
        onClose={() => setPickerOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  inlineInput: { ...Type.body, minWidth: 90, textAlign: 'right', paddingVertical: 0 },
  weekdays: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    padding: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  notes: {
    ...Type.body,
    minHeight: 88,
    padding: Spacing.lg,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  group: { gap: Spacing.sm },
  groupLabel: { paddingHorizontal: Spacing.lg },
});
