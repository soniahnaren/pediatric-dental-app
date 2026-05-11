import { z } from 'zod';

export const createChildSchema = z.object({
  fullName: z.string().min(1).max(100).trim(),
  dateOfBirth: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).default('prefer_not_to_say'),
  medicalHistory: z.string().max(5000).default(''),
  allergies: z.string().max(2000).default(''),
  currentMedications: z.string().max(2000).default(''),
  specialNeeds: z.string().max(2000).default(''),
  insuranceProvider: z.string().max(200).optional(),
  insurancePolicyNumber: z.string().max(100).optional(),
});

export const updateChildSchema = createChildSchema.partial();

export const logBrushingSchema = z.object({
  loggedAt: z.string().datetime().optional(),
});
