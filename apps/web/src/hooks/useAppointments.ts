'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, extractError } from '@/lib/api';

export interface Appointment {
  _id: string;
  type: string;
  status: string;
  scheduledStart: string;
  scheduledEnd: string;
  reason: string;
  isTeledentistry: boolean;
  amount: number;
  childId: { _id: string; fullName: string; dateOfBirth: string; avatarUrl?: string };
  dentistId: {
    _id: string;
    clinic: { name: string; city: string };
    specialties: string[];
    rating: number;
    userId: { fullName: string; phone?: string };
  };
}

export function useAppointments(filter: 'upcoming' | 'past' | 'all' = 'upcoming') {
  return useQuery<Appointment[]>({
    queryKey: ['appointments', filter],
    queryFn: async () => {
      const { data } = await api.get('/appointments/parent', { params: { status: filter } });
      return data.data.appointments;
    },
  });
}

export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { data } = await api.post(`/appointments/${id}/cancel`, { reason });
      return data.data.appointment as Appointment;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment cancelled');
    },
    onError: (err) => toast.error(extractError(err)),
  });
}
