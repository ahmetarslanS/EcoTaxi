import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type Place = {
  id: number;
  name: string;
  district: string | null;
  latitude: number;
  longitude: number;
  is_campus: boolean;
};

export function usePlaces() {
  return useQuery({
    queryKey: ['places'],
    staleTime: 60 * 60 * 1000,
    queryFn: async (): Promise<Place[]> => {
      const { data, error } = await supabase
        .from('places')
        .select('id, name, district, latitude, longitude, is_campus')
        .order('sort_order')
        .order('name');
      if (error) throw error;
      // latitude/longitude are generated from a NOT NULL column, so never null in practice.
      return data.map((p) => ({ ...p, latitude: p.latitude!, longitude: p.longitude! }));
    },
  });
}
