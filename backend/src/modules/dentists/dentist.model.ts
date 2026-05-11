import { Schema, model, Document, Types } from 'mongoose';

export type DentistSpecialty =
  | 'general_pediatric'
  | 'orthodontics'
  | 'oral_surgery'
  | 'special_needs'
  | 'sedation'
  | 'preventive';

export interface IAvailabilitySlot {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  startTime: string;
  endTime: string;
}

export interface IClinicLocation {
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  geo: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface IDentist extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  licenseNumber: string;
  licenseVerifiedAt?: Date;
  licenseDocumentUrl?: string;

  specialties: DentistSpecialty[];
  yearsOfExperience: number;
  qualifications: string[];
  bio: string;
  languages: string[];

  clinic: IClinicLocation;
  acceptedInsurances: string[];

  consultationFee: number;
  emergencyAvailable: boolean;
  teledentistryEnabled: boolean;

  availability: IAvailabilitySlot[];
  bufferMinutes: number;

  rating: number;
  reviewCount: number;

  profileEmbedding?: number[];

  createdAt: Date;
  updatedAt: Date;
}

const availabilitySchema = new Schema<IAvailabilitySlot>(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  },
  { _id: false }
);

const clinicSchema = new Schema<IClinicLocation>(
  {
    name: { type: String, required: true, maxlength: 200 },
    addressLine1: { type: String, required: true, maxlength: 200 },
    addressLine2: { type: String, maxlength: 200 },
    city: { type: String, required: true, maxlength: 100 },
    state: { type: String, required: true, maxlength: 100 },
    postalCode: { type: String, required: true, maxlength: 20 },
    country: { type: String, required: true, maxlength: 100 },
    geo: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v: number[]) => v.length === 2,
          message: 'coordinates must be [longitude, latitude]',
        },
      },
    },
  },
  { _id: false }
);

const dentistSchema = new Schema<IDentist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },

    licenseNumber: { type: String, required: true, unique: true, trim: true },
    licenseVerifiedAt: { type: Date },
    licenseDocumentUrl: { type: String },

    specialties: {
      type: [String],
      enum: ['general_pediatric', 'orthodontics', 'oral_surgery', 'special_needs', 'sedation', 'preventive'],
      default: ['general_pediatric'],
    },
    yearsOfExperience: { type: Number, min: 0, max: 70, default: 0 },
    qualifications: { type: [String], default: [] },
    bio: { type: String, maxlength: 2000, default: '' },
    languages: { type: [String], default: ['English'] },

    clinic: { type: clinicSchema, required: true },
    acceptedInsurances: { type: [String], default: [] },

    consultationFee: { type: Number, min: 0, default: 0 },
    emergencyAvailable: { type: Boolean, default: false },
    teledentistryEnabled: { type: Boolean, default: true },

    availability: { type: [availabilitySchema], default: [] },
    bufferMinutes: { type: Number, default: 10, min: 0, max: 60 },

    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },

    profileEmbedding: { type: [Number], select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

dentistSchema.index({ 'clinic.geo': '2dsphere' });
dentistSchema.index({ specialties: 1, rating: -1 });
dentistSchema.index({ emergencyAvailable: 1 });

export const Dentist = model<IDentist>('Dentist', dentistSchema);
