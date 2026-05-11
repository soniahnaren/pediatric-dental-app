import { Router, Request, Response } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { createChildSchema, updateChildSchema, logBrushingSchema } from './child.schema';
import * as service from './child.service';

const router = Router();

router.use(authenticate, authorize('parent'));

router.post(
  '/',
  validate(createChildSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const child = await service.createChild(req.user!.sub, req.body);
    res.status(201).json({ success: true, data: { child } });
  })
);

router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const children = await service.listMyChildren(req.user!.sub);
    res.json({ success: true, data: { children } });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const child = await service.getChild(req.user!.sub, req.params.id);
    res.json({ success: true, data: { child } });
  })
);

router.patch(
  '/:id',
  validate(updateChildSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const child = await service.updateChild(req.user!.sub, req.params.id, req.body);
    res.json({ success: true, data: { child } });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    await service.deleteChild(req.user!.sub, req.params.id);
    res.json({ success: true, data: { message: 'Child profile deleted' } });
  })
);

router.post(
  '/:id/brushing',
  validate(logBrushingSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const when = req.body.loggedAt ? new Date(req.body.loggedAt) : undefined;
    const child = await service.logBrushing(req.user!.sub, req.params.id, when);
    res.json({
      success: true,
      data: {
        streakDays: child.brushingStreakDays,
        totalPoints: child.totalPoints,
      },
    });
  })
);

export default router;
