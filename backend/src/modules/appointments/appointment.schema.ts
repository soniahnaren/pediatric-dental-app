import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const bookAppointmentSchema = z.object({
  childId: objectId,
  dentistId: objectId,
  type: z.enum(['checkup', 'cleaning', 'consultation', 'emergency', 'follow_up', 'orthodontic', 'teledentistry']),
  scheduledStart: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(180).default(30),
  reason: z.string().min(5).max(500),
  symptoms: z.array(z.string().max(100)).max(20).optional(),
  isTeledentistry: z.boolean().default(false),
});

export const listAppointmentsSchema = z.object({
  status: z.enum(['upcoming', 'past', 'all']).default('all'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().min(3).max(500),
});

export const updateStatusSchema = z.object({
  status: z.enum(['confirmed', 'checked_in', 'in_progress', 'completed', 'no_show']),
  notes: z.string().max(2000).optional(),
});

export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;
