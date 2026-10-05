import type { Place } from '@/features/places/api';

import {
  buildCreateRideInput,
  defaultDeparture,
  initialCreateRideForm,
  isoWeekday,
  parseFare,
} from '../create-form';

const now = new Date(2026, 9, 5, 8, 2); // Mon 5 Oct 2026 08:02 local
const campus: Place = {
  id: 1,
  name: 'Kampüs',
  district: null,
  latitude: 38.38,
  longitude: 27.04,
  is_campus: true,
};
const metro: Place = {
  id: 2,
  name: 'Metro',
  district: null,
  latitude: 38.39,
  longitude: 27.07,
  is_campus: false,
};

describe('create ride form', () => {
  it('defaults departure to ~30 min ahead on a 5-minute boundary', () => {
    const d = defaultDeparture(now);
    expect(d.getHours()).toBe(8);
    expect(d.getMinutes()).toBe(35);
  });

  it('maps JS weekdays to ISO weekdays', () => {
    expect(isoWeekday(new Date(2026, 9, 5))).toBe(1); // Monday
    expect(isoWeekday(new Date(2026, 9, 11))).toBe(7); // Sunday
  });

  it('parses fares with comma decimals and rejects junk', () => {
    expect(parseFare('')).toBeNull();
    expect(parseFare('180,5')).toBe(180.5);
    expect(parseFare('abc')).toBe('invalid');
    expect(parseFare('-5')).toBe('invalid');
  });

  it('requires a place and a future departure', () => {
    const form = { ...initialCreateRideForm(now), departureAt: now };
    expect(buildCreateRideInput(form, campus, now).errors).toEqual({
      place: 'create.errors.placeRequired',
      departureAt: 'create.errors.departureInPast',
    });
  });

  it('puts the campus at the right end of the route', () => {
    const base = { ...initialCreateRideForm(now), place: metro };
    expect(buildCreateRideInput(base, campus, now).input?.destination).toBe(campus);
    expect(buildCreateRideInput({ ...base, direction: 'from_campus' }, campus, now).input?.origin).toBe(
      campus,
    );
  });

  it('drops the fare for private-car rides', () => {
    const form = { ...initialCreateRideForm(now), place: metro, type: 'carpool' as const, fare: '200' };
    expect(buildCreateRideInput(form, campus, now).input?.estimatedFare).toBeNull();
  });

  it('needs weekdays when repeating and sends them sorted', () => {
    const form = { ...initialCreateRideForm(now), place: metro, repeat: true, weekdays: [] };
    expect(buildCreateRideInput(form, campus, now).errors?.weekdays).toBe('create.errors.weekdaysRequired');
    const ok = buildCreateRideInput({ ...form, weekdays: [5, 1, 3] }, campus, now).input;
    expect(ok?.repeatWeekdays).toEqual([1, 3, 5]);
    expect(ok?.repeatUntil).toBe('2026-11-02');
  });
});
