import { MIN_LEAD_MINUTES } from '@/config/app';
import type { Place } from '@/features/places/api';
import { addDays, toISODate } from '@/lib/format';

import type { CreateRideInput, RideDirection, RideType } from './api';

export type CreateRideForm = {
  direction: RideDirection;
  place: Place | null; // the non-campus end
  departureAt: Date;
  capacity: number;
  type: RideType;
  fare: string;
  womenOnly: boolean;
  repeat: boolean;
  weekdays: number[]; // ISO 1..7
  repeatUntil: Date;
  notes: string;
};

export type CreateRideErrors = Partial<Record<'place' | 'departureAt' | 'fare' | 'weekdays', string>>;

/** ISO weekday (1 = Monday ... 7 = Sunday). */
export function isoWeekday(date: Date) {
  return ((date.getDay() + 6) % 7) + 1;
}

export function defaultDeparture(now = new Date()) {
  const d = new Date(now.getTime() + 30 * 60_000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return d;
}

export function initialCreateRideForm(now = new Date()): CreateRideForm {
  const departureAt = defaultDeparture(now);
  return {
    direction: 'to_campus',
    place: null,
    departureAt,
    capacity: 4,
    type: 'taxi_share',
    fare: '',
    womenOnly: false,
    repeat: false,
    weekdays: [isoWeekday(departureAt)],
    repeatUntil: addDays(departureAt, 28),
    notes: '',
  };
}

export function parseFare(text: string): number | null | 'invalid' {
  const normalised = text.trim().replace(',', '.');
  if (!normalised) return null;
  const value = Number(normalised);
  return Number.isFinite(value) && value >= 0 && value <= 100_000 ? value : 'invalid';
}

/** Validates the form and builds the RPC input. Error values are i18n keys. */
export function buildCreateRideInput(
  form: CreateRideForm,
  campus: Place | undefined,
  now = new Date(),
): { input: CreateRideInput; errors?: undefined } | { input?: undefined; errors: CreateRideErrors } {
  const errors: CreateRideErrors = {};
  if (!form.place || !campus) errors.place = 'create.errors.placeRequired';
  if (form.departureAt.getTime() < now.getTime() + MIN_LEAD_MINUTES * 60_000) {
    errors.departureAt = 'create.errors.departureInPast';
  }
  const fare = form.type === 'carpool' ? null : parseFare(form.fare);
  if (fare === 'invalid') errors.fare = 'create.errors.fareInvalid';
  if (form.repeat && form.weekdays.length === 0) errors.weekdays = 'create.errors.weekdaysRequired';
  if (Object.keys(errors).length || !form.place || !campus || fare === 'invalid') return { errors };

  const [origin, destination] = form.direction === 'to_campus' ? [form.place, campus] : [campus, form.place];
  return {
    input: {
      type: form.type,
      direction: form.direction,
      origin,
      destination,
      departureAt: form.departureAt,
      capacity: form.capacity,
      estimatedFare: fare,
      womenOnly: form.womenOnly,
      notes: form.notes.trim(),
      repeatWeekdays: form.repeat ? [...form.weekdays].sort((a, b) => a - b) : [],
      repeatUntil: form.repeat ? toISODate(form.repeatUntil) : null,
    },
  };
}

/** Keeps the date part of `date` and the time part of `time`. */
export function withTime(date: Date, time: Date) {
  const d = new Date(date);
  d.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return d;
}

export function withDate(time: Date, date: Date) {
  return withTime(date, time);
}
