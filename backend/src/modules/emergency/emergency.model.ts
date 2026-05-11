import { Schema, model, Document, Types } from 'mongoose';

export interface IEmergencyTriage extends Document {
  parentId: Types.ObjectId;
  childId: Types.ObjectId;

  symptoms: string[];
  description: string;
  duration?: string;
  hasFever?: boolean;
  hasBleeding?: boolean;
  hasSwelling?: boolean;

  location?: {
    type: 'Point';
    coordinates: [number, number];
  };

  triageLevel: 'EMERGENCY' | 'URGENT' | 'ROUTINE' | 'SELF_CARE';
  aiConfidence: number;
  aiSummary: string;
  recommendation: string;

  outcome?: 'visited_dentist' | 'visited_er' | 'self_resolved' | 'no_action';
  followUpAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const triageSchema = new Schema<IEmergencyTriage>(
  {
    parentId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    childId: { type: Schema.Types.ObjectId, ref: 'Child', required: true, index: true },

    symptoms: { type: [String], required: true },
    description: { type: String, required: true, maxlength: 2000 },
    duration: { type: String, maxlength: 100 },
    hasFever: { type: Boolean },
    hasBleeding: { type: Boolean },
    hasSwelling: { type: Boolean },

    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number] },
    },

    triageLevel: {
      type: String,
      enum: ['EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'],
      required: true,
      index: true,
    },
    aiConfidence: { type: Number, required: true, min: 0, max: 1 },
    aiSummary: { type: String, required: true },
    recommendation: { type: String, required: true },

    outcome: {
      type: String,
      enum: ['visited_dentist', 'visited_er', 'self_resolved', 'no_action'],
    },
    followUpAt: { type: Date },
  },
  { timestamps: true }
);

triageSchema.index({ createdAt: -1 });
triageSchema.index({ triageLevel: 1, createdAt: -1 });

export const EmergencyTriage = model<IEmergencyTriage>('EmergencyTriage', triageSchema);
