import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { Indicator } from '../types';

export function useIndicators() {
  return useQuery<Indicator[]>({
    queryKey: ['indicators'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('indicators')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      return data ?? [];
    },
    staleTime: Infinity,
  });
}
