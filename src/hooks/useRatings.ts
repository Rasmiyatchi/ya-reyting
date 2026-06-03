import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import type { RatingEntry } from '../types';

export function useRatings() {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`ratings-watch-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' },
        () => qc.invalidateQueries({ queryKey: ['ratings'] }))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  return useQuery<RatingEntry[]>({
    queryKey: ['ratings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('submissions')
        .select('user_id, status, admin_score, profile:profiles!submissions_user_id_fkey(*)')
        .eq('status', 'approved');
      if (error) throw error;

      const map = new Map<string, RatingEntry>();
      for (const row of data ?? []) {
        const profile = row.profile as unknown as RatingEntry['profile'];
        if (!profile) continue;
        const existing = map.get(row.user_id);
        if (existing) {
          existing.total_score += Number(row.admin_score);
          existing.approved_count += 1;
        } else {
          map.set(row.user_id, {
            profile,
            total_score: Number(row.admin_score),
            approved_count: 1,
            pending_count: 0,
            rank: 0,
          });
        }
      }

      const { data: pendingData } = await supabase
        .from('submissions')
        .select('user_id')
        .eq('status', 'pending');
      for (const row of pendingData ?? []) {
        const entry = map.get(row.user_id);
        if (entry) entry.pending_count += 1;
      }

      const sorted = [...map.values()].sort((a, b) => b.total_score - a.total_score);
      sorted.forEach((e, i) => { e.rank = i + 1; });
      return sorted;
    },
  });
}
