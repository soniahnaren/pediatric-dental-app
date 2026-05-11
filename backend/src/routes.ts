import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import childRoutes from './modules/children/child.routes';
import appointmentRoutes from './modules/appointments/appointment.routes';
import emergencyRoutes from './modules/emergency/emergency.routes';
import aiRoutes from './modules/ai/ai.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
    },
  });
});

router.use('/auth', authRoutes);
router.use('/children', childRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/ai', aiRoutes);

export default router;
