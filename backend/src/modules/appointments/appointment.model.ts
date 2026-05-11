import { Schema, model, Document, Types } from 'mongoose';

export type AppointmentStatus =
  | 'requested'
  | 'confirmed'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled_by_parent'
  | 'cancelled_by_dentist'
  | 'no_show';

export type AppointmentType = 'checkup' | 'cleaning' | 'consultation' | 'emergency' | 'follow_up' | 'orthodontic' | 'teledentistry';

export interface IAppointment extends Document {
  _id: Types.ObjectId;
  parentId: Types.ObjectId;
  childId: Types.ObjectId;
  dentistId: Types.ObjectId;

  type: AppointmentType;
  status: AppointmentStatus;

  scheduledStart: Date;
  scheduledEnd: Date;
  actualStart?: Date;
  actualEnd?: Date;

  reason: string;
  symptoms: string[];

  isTeledentistry: boolean;
  videoSessionId?: string;

  cancellationReason?: string;
  cancelledAt?: Date;
  cancelledBy?: Types.ObjectId;

  reminderSent: { '24h': boolean; '1h': boolean };

  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  paymentId?: string;
  amount: number;

  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    parentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    childId: { type: Schema.Types.ObjectId, ref: 'Child', required: true, index: true },
    dentistId: { type: Schema.Types.ObjectId, ref: 'Dentist', required: true, index: true },

    type: {
      type: String,
      enum: ['checkup', 'cleaning', 'consultation', 'emergency', 'follow_up', 'orthodontic', 'teledentistry'],
      required: true,
    },
    status: {
      type: String,
      enum: [
        'requested',
        'confirmed',
        'checked_in',
        'in_progress',
        'completed',
        'cancelled_by_parent',
        'cancelled_by_dentist',
        'no_show',
      ],
      default: 'requested',
      index: true,
    },

    scheduledStart: { type: Date, required: true, index: true },
    scheduledEnd: { type: Date, required: true },
    actualStart: { type: Date },
    actualEnd: { type: Date },

    reason: { type: String, required: true, maxlength: 500 },
    symptoms: { type: [String], default: [] },

    isTeledentistry: { type: Boolean, default: false },
    videoSessionId: { type: String },

    cancellationReason: { type: String, maxlength: 500 },
    cancelledAt: { type: Date },
    cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },

    reminderSent: {
      '24h': { type: Boolean, default: false },
      '1h': { type: Boolean, default: false },
    },

    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending',
    },
    paymentId: { type: String },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

appointmentSchema.index({ dentistId: 1, scheduledStart: 1, scheduledEnd: 1 });
appointmentSchema.index({ parentId: 1, scheduledStart: -1 });
appointmentSchema.index({ status: 1, scheduledStart: 1 });

appointmentSchema.pre('validate', function (next) {
  if (this.scheduledEnd <= this.scheduledStart) {
    return next(new Error('scheduledEnd must be after scheduledStart'));
  }
  next();
});

export const Appointment = model<IAppointment>('Appointment', appointmentSchema);
