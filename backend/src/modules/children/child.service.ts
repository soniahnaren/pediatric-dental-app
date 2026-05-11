import { Types } from 'mongoose';
import { Child, IChild } from './child.model';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { logger } from '../../config/logger';

export async function createChild(parentId: string, input: Record<string, unknown>): Promise<IChild> {
  const child = await Child.create({
    ...input,
    parentId: new Types.ObjectId(parentId),
    consentGivenBy: new Types.ObjectId(parentId),
    consentGivenAt: new Date(),
  });

  logger.info({ childId: child._id, parentId }, 'Child profile created');
  return child;
}

export async function listMyChildren(parentId: string): Promise<IChild[]> {
  return Child.find({ parentId }).sort({ createdAt: -1 });
}

export async function getChild(parentId: string, childId: string): Promise<IChild> {
  const child = await Child.findById(childId);
  if (!child) throw new NotFoundError('Child not found');
  if (child.parentId.toString() !== parentId) throw new ForbiddenError();
  return child;
}

export async function updateChild(
  parentId: string,
  childId: string,
  updates: Partial<IChild>
): Promise<IChild> {
  const child = await getChild(parentId, childId);
  Object.assign(child, updates);
  await child.save();
  return child;
}

export async function deleteChild(parentId: string, childId: string): Promise<void> {
  const child = await getChild(parentId, childId);
  await child.deleteOne();
  logger.info({ childId, parentId }, 'Child profile deleted');
}

export async function logBrushing(parentId: string, childId: string, when?: Date): Promise<IChild> {
  const child = await getChild(parentId, childId);
  const now = when ?? new Date();

  const last = child.lastBrushingLogAt;
  if (last) {
    const lastDay = startOfDay(last);
    const today = startOfDay(now);
    const diffDays = Math.round((today.getTime() - lastDay.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return child;
    } else if (diffDays === 1) {
      child.brushingStreakDays += 1;
      child.totalPoints += 10;
    } else {
      child.brushingStreakDays = 1;
      child.totalPoints += 5;
    }
  } else {
    child.brushingStreakDays = 1;
    child.totalPoints += 10;
  }

  child.lastBrushingLogAt = now;
  await child.save();

  logger.info(
    { childId, streak: child.brushingStreakDays, points: child.totalPoints },
    'Brushing logged'
  );
  return child;
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
