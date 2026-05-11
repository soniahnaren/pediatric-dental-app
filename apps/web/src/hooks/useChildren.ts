'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, extractError } from '@/lib/api';

export interface ChildProfile {
  _id: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  avatarUrl?: string;
  medicalHistory?: string;
  allergies?: string;
  currentMedications?: string;
  specialNeeds?: string;
  dentitionStage: string;
  toothMap: Array<{ toothId: string; status: string; notes?: string }>;
  milestones: Array<{ type: string; date: string; notes?: string; toothId?: string }>;
  primaryDentistId?: string;
  insuranceProvider?: string;
  brushingStreakDays: number;
  lastBrushingLogAt?: string;
  totalPoints: number;
  createdAt: string;
}

export function useMyChildren() {
  return useQuery<ChildProfile[]>({
    queryKey: ['children'],
    queryFn: async () => {
      const { data } = await api.get('/children');
      return data.data.children;
    },
  });
}

export function useChild(id: string | undefined) {
  return useQuery<ChildProfile>({
    queryKey: ['children', id],
    queryFn: async () => {
      const { data } = await api.get(`/children/${id}`);
      return data.data.child;
    },
    enabled: !!id,
  });
}

export function useCreateChild() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<ChildProfile>) => {
      const { data } = await api.post('/children', input);
      return data.data.child as ChildProfile;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['children'] });
      toast.success('Child profile added');
    },
    onError: (err) => toast.error(extractError(err)),
  });
}

export function useLogBrushing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (childId: string) => {
      const { data } = await api.post(`/children/${childId}/brushing`, {});
      return data.data as { streakDays: number; totalPoints: number };
    },
    onSuccess: (_data, childId) => {
      qc.invalidateQueries({ queryKey: ['children'] });
      qc.invalidateQueries({ queryKey: ['children', childId] });
      toast.success('Great job! Brushing logged 🦷');
    },
    onError: (err) => toast.error(extractError(err)),
  });
}
