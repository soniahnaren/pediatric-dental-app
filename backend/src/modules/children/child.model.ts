import { Schema, model, Document, Types } from 'mongoose';
import { encryptPHI, decryptPHI } from '../../utils/encryption';

export type ToothStatus = 'healthy' | 'watch' | 'cavity' | 'treated' | 'missing' | 'erupting';
export type DentitionStage = 'pre_eruption' | 'primary' | 'mixed' | 'permanent';

export interface IDentalMilestone {
  type: 'first_tooth' | 'first_visit' | 'tooth_loss' | 'braces_start' | 'braces_end' | 'cavity' | 'extraction';
  date: Date;
  notes?: string;
  toothId?: string;
}

export interface IToothRecord {
  toothId: string;
  status: ToothStatus;
  lastUpdated: Date;
  notes?: string;
}

export interface IChild extends Document {
  _id: Types.ObjectId;
  parentId: Types.ObjectId;

  fullName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  avatarUrl?: string;

  medicalHistory: string;
  allergies: string;
  currentMedications: string;
  specialNeeds: string;

  dentitionStage: DentitionStage;
  toothMap: IToothRecord[];
  milestones: IDentalMilestone[];

  primaryDentistId?: Types.ObjectId;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;

  brushingStreakDays: number;
  lastBrushingLogAt?: Date;
  totalPoints: number;

  consentGivenBy: Types.ObjectId;
  consentGivenAt: Date;

  createdAt: Date;
  updatedAt: Date;

  ageInYears(): number;
  ageGroup(): 'infant' | 'toddler' | 'preschool' | 'school_age' | 'preteen' | 'teen';
}

const toothRecordSchema = new Schema<IToothRecord>(
  {
    toothId: { type: String, required: true },
    status: {
      type: String,
      enum: ['healthy', 'watch', 'cavity', 'treated', 'missing', 'erupting'],
      default: 'healthy',
    },
    lastUpdated: { type: Date, default: Date.now },
    notes: { type: String, maxlength: 500 },
  },
  { _id: false }
);

const milestoneSchema = new Schema<IDentalMilestone>(
  {
    type: {
      type: String,
      enum: ['first_tooth', 'first_visit', 'tooth_loss', 'braces_start', 'braces_end', 'cavity', 'extraction'],
      required: true,
    },
    date: { type: Date, required: true },
    notes: { type: String, maxlength: 500 },
    toothId: { type: String },
  },
  { _id: true, timestamps: true }
);

const childSchema = new Schema<IChild>(
  {
    parentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    dateOfBirth: { type: Date, required: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: 'prefer_not_to_say',
    },
    avatarUrl: { type: String },

    medicalHistory: {
      type: String,
      default: '',
      set: encryptPHI,
      get: decryptPHI,
    },
    allergies: {
      type: String,
      default: '',
      set: encryptPHI,
      get: decryptPHI,
    },
    currentMedications: {
      type: String,
      default: '',
      set: encryptPHI,
      get: decryptPHI,
    },
    specialNeeds: {
      type: String,
      default: '',
      set: encryptPHI,
      get: decryptPHI,
    },

    dentitionStage: {
      type: String,
      enum: ['pre_eruption', 'primary', 'mixed', 'permanent'],
      default: 'pre_eruption',
    },
    toothMap: { type: [toothRecordSchema], default: [] },
    milestones: { type: [milestoneSchema], default: [] },

    primaryDentistId: { type: Schema.Types.ObjectId, ref: 'Dentist' },
    insuranceProvider: { type: String, trim: true },
    insurancePolicyNumber: { type: String, trim: true, set: encryptPHI, get: decryptPHI },

    brushingStreakDays: { type: Number, default: 0, min: 0 },
    lastBrushingLogAt: { type: Date },
    totalPoints: { type: Number, default: 0, min: 0 },

    consentGivenBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    consentGivenAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: { getters: true, virtuals: true },
    toObject: { getters: true, virtuals: true },
  }
);

childSchema.methods.ageInYears = function (): number {
  const ms = Date.now() - this.dateOfBirth.getTime();
  return Math.floor(ms / (365.25 * 24 * 60 * 60 * 1000));
};

childSchema.methods.ageGroup = function (): IChild['ageGroup'] extends () => infer R ? R : never {
  const age = this.ageInYears();
  if (age < 1) return 'infant';
  if (age < 3) return 'toddler';
  if (age < 6) return 'preschool';
  if (age < 10) return 'school_age';
  if (age < 13) return 'preteen';
  return 'teen';
};

childSchema.index({ parentId: 1, createdAt: -1 });
childSchema.index({ primaryDentistId: 1 });

export const Child = model<IChild>('Child', childSchema);
