import { Types } from 'mongoose';
import { Appointment, IAppointment } from './appointment.model';
import { Dentist } from '../dentists/dentist.model';
import { Child } from '../children/child.model';
import { BookAppointmentInput } from './appointment.schema';
import {
  ConflictError,
  NotFoundError,
  BadRequestError,
  ForbiddenError,
} from '../../utils/errors';
import { logger } from '../../config/logger';

export async function bookAppointment(parentId: string, input: BookAppointmentInput): Promise<IAppointment> {
  const child = await Child.findOne({ _id: input.childId, parentId });
  if (!child) throw new NotFoundError('Child not found');

  const dentist = await Dentist.findById(input.dentistId);
  if (!dentist) throw new NotFoundError('Dentist not found');

  const start = new Date(input.scheduledStart);
  if (start.getTime() < Date.now() + 30 * 60 * 1000) {
    throw new BadRequestError('Appointment must be at least 30 minutes in the future');
  }
  const end = new Date(start.getTime() + input.durationMinutes * 60 * 1000);

  if (!isWithinAvailability(dentist.availability, start, end)) {
    throw new BadRequestError("This time falls outside the dentist's available hours");
  }

  const conflict = await Appointment.findOne({
    dentistId: dentist._id,
    status: { $in: ['requested', 'confirmed', 'checked_in', 'in_progress'] },
    $or: [
      { scheduledStart: { $lt: end }, scheduledEnd: { $gt: start } },
    ],
  });
  if (conflict) {
    throw new ConflictError('This time slot is no longer available');
  }

  const appointment = await Appointment.create({
    parentId: new Types.ObjectId(parentId),
    childId: child._id,
    dentistId: dentist._id,
    type: input.type,
    status: 'requested',
    scheduledStart: start,
    scheduledEnd: end,
    reason: input.reason,
    symptoms: input.symptoms || [],
    isTeledentistry: input.isTeledentistry,
    amount: dentist.consultationFee,
  });

  logger.info({ appointmentId: appointment._id, parentId, dentistId: dentist._id }, 'Appointment booked');

  return appointment;
}

export async function listAppointmentsForParent(
  parentId: string,
  filter: 'upcoming' | 'past' | 'all',
  limit = 20
): Promise<IAppointment[]> {
  const now = new Date();
  const query: Record<string, unknown> = { parentId };

  if (filter === 'upcoming') {
    query.scheduledStart = { $gte: now };
    query.status = { $in: ['requested', 'confirmed', 'checked_in', 'in_progress'] };
  } else if (filter === 'past') {
    query.$or = [
      { scheduledStart: { $lt: now } },
      { status: { $in: ['completed', 'cancelled_by_parent', 'cancelled_by_dentist', 'no_show'] } },
    ];
  }

  return Appointment.find(query)
    .sort({ scheduledStart: filter === 'past' ? -1 : 1 })
    .limit(limit)
    .populate('childId', 'fullName dateOfBirth avatarUrl')
    .populate({
      path: 'dentistId',
      select: 'clinic specialties rating userId',
      populate: { path: 'userId', select: 'fullName phone' },
    });
}

export async function listAppointmentsForDentist(
  dentistUserId: string,
  date?: string
): Promise<IAppointment[]> {
  const dentist = await Dentist.findOne({ userId: dentistUserId });
  if (!dentist) throw new NotFoundError('Dentist profile not found');

  const query: Record<string, unknown> = { dentistId: dentist._id };

  if (date) {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    query.scheduledStart = { $gte: dayStart, $lt: dayEnd };
  }

  return Appointment.find(query)
    .sort({ scheduledStart: 1 })
    .populate('childId', 'fullName dateOfBirth')
    .populate('parentId', 'fullName phone email');
}

export async function cancelAppointment(
  userId: string,
  appointmentId: string,
  reason: string,
  byRole: 'parent' | 'dentist'
): Promise<IAppointment> {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new NotFoundError('Appointment not found');

  if (byRole === 'parent' && appt.parentId.toString() !== userId) {
    throw new ForbiddenError();
  }

  if (['completed', 'cancelled_by_parent', 'cancelled_by_dentist', 'no_show'].includes(appt.status)) {
    throw new BadRequestError(`Cannot cancel an appointment with status ${appt.status}`);
  }

  appt.status = byRole === 'parent' ? 'cancelled_by_parent' : 'cancelled_by_dentist';
  appt.cancellationReason = reason;
  appt.cancelledAt = new Date();
  appt.cancelledBy = new Types.ObjectId(userId);
  await appt.save();

  logger.info({ appointmentId, byRole, userId }, 'Appointment cancelled');

  return appt;
}

export async function updateAppointmentStatus(
  dentistUserId: string,
  appointmentId: string,
  newStatus: 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'no_show'
): Promise<IAppointment> {
  const appt = await Appointment.findById(appointmentId);
  if (!appt) throw new NotFoundError('Appointment not found');

  const dentist = await Dentist.findOne({ userId: dentistUserId });
  if (!dentist || dentist._id.toString() !== appt.dentistId.toString()) {
    throw new ForbiddenError();
  }

  const validTransitions: Record<string, string[]> = {
    requested: ['confirmed', 'cancelled_by_dentist'],
    confirmed: ['checked_in', 'no_show', 'cancelled_by_dentist'],
    checked_in: ['in_progress'],
    in_progress: ['completed'],
  };

  if (!validTransitions[appt.status]?.includes(newStatus)) {
    throw new BadRequestError(`Invalid transition from ${appt.status} to ${newStatus}`);
  }

  appt.status = newStatus;
  if (newStatus === 'in_progress') appt.actualStart = new Date();
  if (newStatus === 'completed') appt.actualEnd = new Date();
  await appt.save();

  return appt;
}

function isWithinAvailability(
  availability: Array<{ dayOfWeek: number; startTime: string; endTime: string }>,
  start: Date,
  end: Date
): boolean {
  const day = start.getDay();
  const slots = availability.filter((s) => s.dayOfWeek === day);
  if (slots.length === 0) return false;

  const startMin = start.getHours() * 60 + start.getMinutes();
  const endMin = end.getHours() * 60 + end.getMinutes();

  return slots.some((slot) => {
    const [sh, sm] = slot.startTime.split(':').map(Number);
    const [eh, em] = slot.endTime.split(':').map(Number);
    return startMin >= sh * 60 + sm && endMin <= eh * 60 + em;
  });
}
