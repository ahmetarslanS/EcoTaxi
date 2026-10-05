import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type UniversityDomain = { domain: string; universityName: string };

export function useUniversityDomains() {
  return useQuery({
    queryKey: ['university-domains'],
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: async (): Promise<UniversityDomain[]> => {
      const { data, error } = await supabase
        .from('university_domains')
        .select('domain, university:universities!inner(name)')
        .order('domain');
      if (error) throw error;
      return data.map((d) => ({ domain: d.domain, universityName: d.university.name }));
    },
  });
}
