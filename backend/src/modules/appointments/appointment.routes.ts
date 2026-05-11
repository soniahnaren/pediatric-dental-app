import { Router, Request, Response } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  bookAppointmentSchema,
  listAppointmentsSchema,
  cancelAppointmentSchema,
  updateStatusSchema,
} from './appointment.schema';
import * as service from './appointment.service';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('parent'),
  validate(bookAppointmentSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const appt = await service.bookAppointment(req.user!.sub, req.body);
    res.status(201).json({ success: true, data: { appointment: appt } });
  })
);

router.get(
  '/parent',
  authenticate,
  authorize('parent'),
  validate(listAppointmentsSchema, 'query'),
  asyncHandler(async (req: Request, res: Response) => {
    const appts = await service.listAppointmentsForParent(
      req.user!.sub,
      req.query.status as 'upcoming' | 'past' | 'all',
      Number(req.query.limit) || 20
    );
    res.json({ success: true, data: { appointments: appts } });
  })
);

router.get(
  '/dentist',
  authenticate,
  authorize('dentist'),
  asyncHandler(async (req: Request, res: Response) => {
    const appts = await service.listAppointmentsForDentist(
      req.user!.sub,
      req.query.date as string | undefined
    );
    res.json({ success: true, data: { appointments: appts } });
  })
);

router.post(
  '/:id/cancel',
  authenticate,
  validate(cancelAppointmentSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const role = req.user!.role === 'dentist' ? 'dentist' : 'parent';
    const appt = await service.cancelAppointment(req.user!.sub, req.params.id, req.body.reason, role);
    res.json({ success: true, data: { appointment: appt } });
  })
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('dentist'),
  validate(updateStatusSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const appt = await service.updateAppointmentStatus(req.user!.sub, req.params.id, req.body.status);
    res.json({ success: true, data: { appointment: appt } });
  })
);

export default router;
