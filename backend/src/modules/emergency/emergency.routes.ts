import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { triageSchema, findNearbyEmergencySchema } from './emergency.schema';
import * as emergencyService from './emergency.service';

const router = Router();

const triageLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many triage requests' } },
});

router.post(
  '/triage',
  authenticate,
  authorize('parent'),
  triageLimiter,
  validate(triageSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await emergencyService.performTriage(req.user!.sub, req.body);
    res.json({ success: true, data: result });
  })
);

router.get(
  '/nearby',
  authenticate,
  authorize('parent'),
  validate(findNearbyEmergencySchema, 'query'),
  asyncHandler(async (req: Request, res: Response) => {
    const clinics = await emergencyService.findNearbyEmergencyClinics({
      latitude: Number(req.query.latitude),
      longitude: Number(req.query.longitude),
      radiusKm: Number(req.query.radiusKm) || 15,
    });
    res.json({ success: true, data: { clinics } });
  })
);

router.get(
  '/triages',
  authenticate,
  authorize('parent'),
  asyncHandler(async (req: Request, res: Response) => {
    const triages = await emergencyService.listMyTriages(req.user!.sub);
    res.json({ success: true, data: { triages } });
  })
);

router.patch(
  '/triages/:id/outcome',
  authenticate,
  authorize('parent'),
  asyncHandler(async (req: Request, res: Response) => {
    const updated = await emergencyService.updateOutcome(
      req.user!.sub,
      req.params.id,
      req.body.outcome
    );
    res.json({ success: true, data: { triage: updated } });
  })
);

export default router;
