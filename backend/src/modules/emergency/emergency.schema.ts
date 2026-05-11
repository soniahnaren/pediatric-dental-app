import { z } from 'zod';

export const triageSchema = z.object({
  childId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid child id'),
  symptoms: z.array(z.string().min(1).max(100)).min(1).max(20),
  description: z.string().min(10).max(2000),
  duration: z.string().max(100).optional(),
  hasFever: z.boolean().optional(),
  hasBleeding: z.boolean().optional(),
  hasSwelling: z.boolean().optional(),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .optional(),
});

export const findNearbyEmergencySchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(50).default(15),
});

export type TriageRequestInput = z.infer<typeof triageSchema>;
