import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type Gender = Database['public']['Enums']['gender'];

export const profileKeys = {
  me: (id: string) => ['profile', 'me', id] as const,
  impact: ['profile', 'impact'] as const,
  campusImpact: ['campus-impact'] as const,
};

/** Own profile including private fields (phone, gender) via my_profile(). */
export function useMyProfile() {
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  return useQuery({
    queryKey: profileKeys.me(userId),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('my_profile')
        .select(
          'id, full_name, role, gender, phone, rating_avg, rating_count, university:universities(name, short_name)',
        )
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateProfile() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patch: { full_name?: string; phone?: string | null; gender?: Gender | null }) => {
      const { error } = await supabase.from('profiles').update(patch).eq('id', session!.user.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}

export function useMyImpact() {
  return useQuery({
    queryKey: profileKeys.impact,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_impact').single();
      if (error) throw error;
      return data;
    },
  });
}

export function useCampusImpact() {
  return useQuery({
    queryKey: profileKeys.campusImpact,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('university_impact').single();
      if (error) throw error;
      return data;
    },
  });
}
