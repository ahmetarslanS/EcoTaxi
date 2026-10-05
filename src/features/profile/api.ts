import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';

export const profileKeys = {
  detail: (id: string) => ['profiles', id] as const,
};

export function useMyProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: profileKeys.detail(userId ?? ''),
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, avatar_url, rating_avg, rating_count, rides_completed')
        .eq('id', userId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}
