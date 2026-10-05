import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';

export const REPORT_REASONS = ['spam', 'unsafe', 'harassment', 'noShow', 'payment', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export function useReport() {
  const { session } = useAuth();
  return useMutation({
    mutationFn: async (input: {
      reason: ReportReason;
      details: string;
      userId?: string;
      rideId?: string;
      messageId?: number;
    }) => {
      const { error } = await supabase.from('reports').insert({
        reporter_id: session!.user.id,
        reported_user_id: input.userId ?? null,
        ride_id: input.rideId ?? null,
        message_id: input.messageId ?? null,
        reason: [input.reason, input.details.trim()].filter(Boolean).join(': '),
      });
      if (error) throw error;
    },
  });
}

export function useBlockUser() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from('blocks')
        .upsert({ blocker_id: session!.user.id, blocked_id: userId }, { ignoreDuplicates: true });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rides'] }),
  });
}
