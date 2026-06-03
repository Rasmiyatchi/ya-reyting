import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Submission } from '../types';

const SELECT = '*, profile:profiles!submissions_user_id_fkey(*), indicator:indicators(*)';

export function useMySubmissions(userId: string | undefined) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`my-submissions-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions', filter: `user_id=eq.${userId}` },
        () => qc.invalidateQueries({ queryKey: ['submissions', 'my', userId] }))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, qc]);

  return useQuery<Submission[]>({
    queryKey: ['submissions', 'my', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('submissions')
        .select(SELECT)
        .eq('user_id', userId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Submission[];
    },
  });
}

export function useAllSubmissions() {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`all-submissions-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' },
        () => qc.invalidateQueries({ queryKey: ['submissions', 'all'] }))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  return useQuery<Submission[]>({
    queryKey: ['submissions', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('submissions')
        .select(SELECT)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Submission[];
    },
  });
}

export function useSubmitWork() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      user_id: string;
      indicator_id: number;
      description: string;
      file?: File;
    }) => {
      let file_url: string | null = null;
      let file_name: string | null = null;

      if (payload.file) {
        const ext = payload.file.name.split('.').pop();
        const path = `${payload.user_id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('submissions')
          .upload(path, payload.file);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('submissions').getPublicUrl(path);
        file_url = publicUrl;
        file_name = payload.file.name;
      }

      const { error } = await supabase.from('submissions').insert({
        user_id: payload.user_id,
        indicator_id: payload.indicator_id,
        description: payload.description,
        file_url,
        file_name,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['submissions'] }),
  });
}

export function useReviewSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      id: string;
      status: 'approved' | 'rejected';
      admin_score: number;
      admin_comment: string;
      reviewed_by: string;
    }) => {
      const { data, error } = await supabase
        .from('submissions')
        .update({
          status: payload.status,
          admin_score: payload.admin_score,
          admin_comment: payload.admin_comment,
          reviewed_by: payload.reviewed_by,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', payload.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Barcha bog'liq cache ni majburan yangilaymiz
      qc.invalidateQueries({ queryKey: ['submissions'] });
      qc.invalidateQueries({ queryKey: ['ratings'] });
    },
  });
}
