import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import type { Place } from '@/features/places/api';
import { addDays, startOfDay } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type Enums = Database['public']['Enums'];
export type RideType = Enums['ride_type'];
export type RideDirection = Enums['ride_direction'];
export type RideStatus = Enums['ride_status'];
export type MemberStatus = Enums['member_status'];

// Geography columns are never selected; coordinates come from places when needed.
const RIDE_FIELDS =
  'id, type, direction, origin_name, destination_name, departure_at, capacity, seats_taken, estimated_fare, women_only, notes, status, series_id, creator_id';
const PERSON_FIELDS = 'id, full_name, role, rating_avg, rating_count';

export const rideKeys = {
  all: ['rides'] as const,
  feed: (direction: RideDirection, day: string) => ['rides', 'feed', direction, day] as const,
  detail: (id: string) => ['rides', 'detail', id] as const,
  mine: (scope: 'upcoming' | 'past') => ['rides', 'mine', scope] as const,
};

export function useRideFeed(direction: RideDirection, day: Date) {
  return useQuery({
    queryKey: rideKeys.feed(direction, day.toDateString()),
    queryFn: async () => {
      const from = new Date(Math.max(startOfDay(day).getTime(), Date.now()));
      const to = addDays(startOfDay(day), 1);
      const { data, error } = await supabase
        .from('rides')
        .select(`${RIDE_FIELDS}, creator:profiles!rides_creator_id_fkey(${PERSON_FIELDS})`)
        .eq('direction', direction)
        .in('status', ['open', 'full'])
        .gte('departure_at', from.toISOString())
        .lt('departure_at', to.toISOString())
        .order('departure_at');
      if (error) throw error;
      return data;
    },
  });
}

export type FeedRide = NonNullable<ReturnType<typeof useRideFeed>['data']>[number];

export function useRide(id: string) {
  return useQuery({
    queryKey: rideKeys.detail(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rides')
        .select(
          `${RIDE_FIELDS}, creator:profiles!rides_creator_id_fkey(${PERSON_FIELDS}),
           members:ride_members(user_id, status, is_creator, created_at, profile:profiles(${PERSON_FIELDS}))`,
        )
        .eq('id', id)
        .order('created_at', { referencedTable: 'ride_members' })
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export type RideDetail = NonNullable<NonNullable<ReturnType<typeof useRide>['data']>>;

/** Rides I organise or have requested/joined. */
export function useMyRides(scope: 'upcoming' | 'past') {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  return useQuery({
    queryKey: rideKeys.mine(scope),
    enabled: !!userId,
    queryFn: async () => {
      const now = new Date().toISOString();
      let query = supabase
        .from('ride_members')
        .select(
          `status, is_creator, ride:rides!inner(${RIDE_FIELDS}, creator:profiles!rides_creator_id_fkey(${PERSON_FIELDS}),
           requests:ride_members(user_id, status))`,
        )
        .eq('user_id', userId)
        .in('status', ['pending', 'accepted']);
      query =
        scope === 'upcoming'
          ? query.gte('ride.departure_at', now).in('ride.status', ['open', 'full'])
          : query.or(`departure_at.lt.${now},status.in.(completed,cancelled,expired)`, {
              referencedTable: 'ride',
            });
      const { data, error } = await query;
      if (error) throw error;
      return data
        .map((m) => ({
          ...m.ride,
          myStatus: m.status,
          isCreator: m.is_creator,
          pendingRequests: m.is_creator ? m.ride.requests.filter((r) => r.status === 'pending').length : 0,
        }))
        .sort((a, b) =>
          scope === 'upcoming'
            ? a.departure_at.localeCompare(b.departure_at)
            : b.departure_at.localeCompare(a.departure_at),
        );
    },
  });
}

export type CreateRideInput = {
  type: RideType;
  direction: RideDirection;
  origin: Place;
  destination: Place;
  departureAt: Date;
  capacity: number;
  estimatedFare: number | null;
  womenOnly: boolean;
  notes: string;
  repeatWeekdays: number[];
  repeatUntil: string | null; // YYYY-MM-DD
};

export function useCreateRide() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateRideInput) => {
      const { data, error } = await supabase.rpc('create_ride', {
        p_type: input.type,
        p_direction: input.direction,
        p_origin_name: input.origin.name,
        p_origin_lat: input.origin.latitude,
        p_origin_lng: input.origin.longitude,
        p_destination_name: input.destination.name,
        p_destination_lat: input.destination.latitude,
        p_destination_lng: input.destination.longitude,
        p_departure_at: input.departureAt.toISOString(),
        p_capacity: input.capacity,
        p_estimated_fare: input.type === 'carpool' ? undefined : (input.estimatedFare ?? undefined),
        p_women_only: input.womenOnly,
        p_notes: input.notes || undefined,
        p_repeat_weekdays: input.repeatWeekdays.length ? input.repeatWeekdays : undefined,
        p_repeat_until: input.repeatWeekdays.length ? (input.repeatUntil ?? undefined) : undefined,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: rideKeys.all }),
  });
}

/** All membership/ride state changes refresh every ride query. */
function useRideMutation<TVars>(fn: (vars: TVars) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: rideKeys.all }),
  });
}

export function useRequestToJoin() {
  const { session } = useAuth();
  return useRideMutation(async ({ rideId, rejoin }: { rideId: string; rejoin: boolean }) => {
    const userId = session!.user.id;
    const { error } = rejoin
      ? await supabase
          .from('ride_members')
          .update({ status: 'pending' })
          .eq('ride_id', rideId)
          .eq('user_id', userId)
      : await supabase.from('ride_members').insert({ ride_id: rideId, user_id: userId });
    if (error) throw error;
  });
}

export function useLeaveRide() {
  const { session } = useAuth();
  return useRideMutation(async (rideId: string) => {
    const { error } = await supabase
      .from('ride_members')
      .update({ status: 'left' })
      .eq('ride_id', rideId)
      .eq('user_id', session!.user.id);
    if (error) throw error;
  });
}

export function useRespondToRequest() {
  return useRideMutation(
    async ({ rideId, userId, accept }: { rideId: string; userId: string; accept: boolean }) => {
      const { error } = await supabase
        .from('ride_members')
        .update({ status: accept ? 'accepted' : 'rejected' })
        .eq('ride_id', rideId)
        .eq('user_id', userId);
      if (error) throw error;
    },
  );
}

export function useCancelRide() {
  return useRideMutation(async (rideId: string) => {
    const { error } = await supabase.from('rides').update({ status: 'cancelled' }).eq('id', rideId);
    if (error) throw error;
  });
}

export function useStopSeries() {
  return useRideMutation(async (seriesId: string) => {
    const { error } = await supabase.from('ride_series').update({ active: false }).eq('id', seriesId);
    if (error) throw error;
  });
}

/** Rough per-person share when the ride fills up. */
export function perPersonFare(total: number | null, people: number) {
  if (total == null || people < 1) return null;
  return Math.ceil(total / people);
}

export function seatsLeft(ride: { capacity: number; seats_taken: number }) {
  return Math.max(0, ride.capacity - ride.seats_taken);
}
