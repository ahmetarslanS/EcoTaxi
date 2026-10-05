import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type ChatMessage = {
  id: number;
  ride_id: string;
  sender_id: string;
  kind: Database['public']['Enums']['message_kind'];
  body: string;
  created_at: string;
  sender: { id: string; full_name: string } | null;
  /** Local-only: optimistic message not yet confirmed by the server. */
  pending?: boolean;
};

const PAGE = 100;

export const chatKeys = {
  messages: (rideId: string) => ['chat', rideId] as const,
  unread: ['unread'] as const,
};

/** Newest first (for an inverted list). Live via Realtime; RLS limits it to ride members. */
export function useMessages(rideId: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: chatKeys.messages(rideId),
    queryFn: async (): Promise<ChatMessage[]> => {
      const { data, error } = await supabase
        .from('messages')
        .select('id, ride_id, sender_id, kind, body, created_at, sender:profiles(id, full_name)')
        .eq('ride_id', rideId)
        .order('created_at', { ascending: false })
        .limit(PAGE);
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel(`chat:${rideId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `ride_id=eq.${rideId}` },
        (payload) => {
          const row = payload.new as Omit<ChatMessage, 'sender'>;
          queryClient.setQueryData<ChatMessage[]>(chatKeys.messages(rideId), (old = []) => {
            if (old.some((m) => m.id === row.id)) return old;
            const known = old.find((m) => m.sender_id === row.sender_id)?.sender ?? null;
            if (!known) void queryClient.invalidateQueries({ queryKey: chatKeys.messages(rideId) });
            return [{ ...row, sender: known }, ...old];
          });
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [rideId, queryClient]);

  return query;
}

export function useSendMessage(rideId: string) {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const key = chatKeys.messages(rideId);
  return useMutation({
    mutationFn: async (body: string) => {
      const { data, error } = await supabase
        .from('messages')
        .insert({ ride_id: rideId, sender_id: session!.user.id, body })
        .select('id, ride_id, sender_id, kind, body, created_at, sender:profiles(id, full_name)')
        .single();
      if (error) throw error;
      return data;
    },
    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey: key });
      const tempId = -Date.now();
      queryClient.setQueryData<ChatMessage[]>(key, (old = []) => [
        {
          id: tempId,
          ride_id: rideId,
          sender_id: session!.user.id,
          kind: 'user',
          body,
          created_at: new Date().toISOString(),
          sender: null,
          pending: true,
        },
        ...old,
      ]);
      return { tempId };
    },
    onSuccess: (saved, _body, ctx) => {
      queryClient.setQueryData<ChatMessage[]>(key, (old = []) => {
        const withoutTemp = old.filter((m) => m.id !== ctx?.tempId);
        return withoutTemp.some((m) => m.id === saved.id) ? withoutTemp : [saved, ...withoutTemp];
      });
    },
    onError: (_e, _body, ctx) => {
      queryClient.setQueryData<ChatMessage[]>(key, (old = []) => old.filter((m) => m.id !== ctx?.tempId));
    },
  });
}

export async function markRideRead(rideId: string) {
  await supabase.rpc('mark_ride_read', { p_ride_id: rideId });
}

/** ride_id -> unread count, for rides I'm an accepted member of. */
export function useUnreadCounts() {
  const { session } = useAuth();
  return useQuery({
    queryKey: chatKeys.unread,
    enabled: !!session,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_unread_counts');
      if (error) throw error;
      return Object.fromEntries(data.map((r) => [r.ride_id, Number(r.unread)])) as Record<string, number>;
    },
  });
}

export function useRideContacts(rideId: string) {
  return useQuery({
    queryKey: ['ride-contacts', rideId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('ride_contacts', { p_ride_id: rideId });
      if (error) throw error;
      return data;
    },
  });
}
