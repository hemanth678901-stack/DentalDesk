export type Language = 'en' | 'te';

export type AppointmentStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'any';

export interface ClinicPublic {
  id: string;
  clinicName: string;
  tagline: string;
  address: string;
  locality: string;
  city: string;
  pincode: string;
  primaryPhone: string;
  whatsappNumber: string;
  consultationFeeNote: string;
  noticeBanner: string;
  workingHours: string;
  emergencyNote: string;
  updatedAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  qualifications: string;
  speciality: string;
  regNumber: string;
  experienceYears: number;
  bio: string;
  bioTe?: string;
  isApproved: boolean;
  displayOrder: number;
  languages: string;
  avatarSeed?: string;
}

export interface Service {
  id: string;
  category: string;
  name: string;
  nameTe?: string;
  shortDescription: string;
  shortDescriptionTe?: string;
  detailedDescription: string;
  durationEstimate: string;
  isConfirmationRequired: boolean;
  displayOrder: number;
  highlights: string[];
}

export interface FAQ {
  id: string;
  question: string;
  questionTe?: string;
  answer: string;
  answerTe?: string;
  category: 'fees' | 'appointments' | 'treatments' | 'hygiene' | 'emergency';
  displayOrder: number;
}

export interface AppointmentRequest {
  id: string;
  patientName: string;
  contactNumber: string;
  preferredDate: string;
  preferredSlot: TimeSlot;
  doctorId?: string;
  treatmentCategory?: string;
  notes?: string;
  consentAgreed: boolean;
  status: AppointmentStatus;
  statusReason?: string;
  assignedDoctorName?: string;
  confirmedTimeSlot?: string;
  staffNotes?: string;
  updatedByStaffUid?: string;
  createdAt: string;
  updatedAt?: string;
}

export type StaffRole = 'admin' | 'receptionist' | 'doctor';

export interface StaffProfile {
  uid: string;
  displayName: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
