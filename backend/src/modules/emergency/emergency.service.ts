import { Types } from 'mongoose';
import { triageEmergency } from '../ai/ai.service';
import { EmergencyTriage } from './emergency.model';
import { Child } from '../children/child.model';
import { Dentist } from '../dentists/dentist.model';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { TriageRequestInput } from './emergency.schema';
import { logger } from '../../config/logger';

export async function performTriage(parentId: string, input: TriageRequestInput) {
  const child = await Child.findOne({ _id: input.childId, parentId });
  if (!child) throw new NotFoundError('Child not found or access denied');

  const aiResult = await triageEmergency({
    childAge: child.ageInYears(),
    symptoms: input.symptoms,
    description: input.description,
    duration: input.duration,
    hasFever: input.hasFever,
    hasBleeding: input.hasBleeding,
    hasSwelling: input.hasSwelling,
  });

  const record = await EmergencyTriage.create({
    parentId: new Types.ObjectId(parentId),
    childId: child._id,
    symptoms: input.symptoms,
    description: input.description,
    duration: input.duration,
    hasFever: input.hasFever,
    hasBleeding: input.hasBleeding,
    hasSwelling: input.hasSwelling,
    location: input.location
      ? { type: 'Point', coordinates: [input.location.longitude, input.location.latitude] }
      : undefined,
    triageLevel: aiResult.triageLevel,
    aiConfidence: aiResult.confidence,
    aiSummary: aiResult.summary,
    recommendation: aiResult.recommendation,
  });

  let nearbyClinics: unknown[] = [];
  if (aiResult.shouldEscalate && input.location) {
    nearbyClinics = await findNearbyEmergencyClinics({
      latitude: input.location.latitude,
      longitude: input.location.longitude,
      radiusKm: 15,
    });
  }

  logger.info(
    { triageId: record._id, level: aiResult.triageLevel, parentId, childId: child._id },
    'Triage saved'
  );

  return {
    triageId: record._id,
    ...aiResult,
    nearbyClinics,
  };
}

export async function findNearbyEmergencyClinics(params: {
  latitude: number;
  longitude: number;
  radiusKm: number;
}) {
  const { latitude, longitude, radiusKm } = params;

  const dentists = await Dentist.find({
    emergencyAvailable: true,
    'clinic.geo': {
      $near: {
        $geometry: { type: 'Point', coordinates: [longitude, latitude] },
        $maxDistance: radiusKm * 1000,
      },
    },
  })
    .limit(10)
    .populate('userId', 'fullName phone')
    .select('clinic specialties rating reviewCount consultationFee userId');

  return dentists;
}

export async function listMyTriages(parentId: string, limit = 20) {
  return EmergencyTriage.find({ parentId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('childId', 'fullName dateOfBirth');
}

export async function updateOutcome(
  parentId: string,
  triageId: string,
  outcome: 'visited_dentist' | 'visited_er' | 'self_resolved' | 'no_action'
) {
  const record = await EmergencyTriage.findById(triageId);
  if (!record) throw new NotFoundError('Triage record not found');
  if (record.parentId.toString() !== parentId) throw new ForbiddenError();

  record.outcome = outcome;
  await record.save();
  return record;
}
