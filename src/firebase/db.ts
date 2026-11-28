import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  waitForAuthInit,
  logFirestoreError,
  emitStorageSyncNotice,
} from './config';
import {
  ClinicPublic,
  Doctor,
  Service,
  FAQ,
  AppointmentRequest,
  StaffProfile,
  OperationType,
  AppointmentStatus,
} from '../types';
import {
  INITIAL_CLINIC_PUBLIC,
  INITIAL_DOCTORS,
  INITIAL_SERVICES,
  INITIAL_FAQS,
} from './seedData';
import { formatFirestoreTimestamp } from '../utils/storage';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

export function normalizeAppointmentDoc(
  id: string,
  raw: Record<string, unknown>
): AppointmentRequest {
  return {
    id,
    patientName: String(raw.patientName || ''),
    contactNumber: String(raw.contactNumber || ''),
    preferredDate: String(raw.preferredDate || ''),
    preferredSlot: (raw.preferredSlot as AppointmentRequest['preferredSlot']) || 'any',
    doctorId: typeof raw.doctorId === 'string' && raw.doctorId ? raw.doctorId : undefined,
    treatmentCategory:
      typeof raw.treatmentCategory === 'string' && raw.treatmentCategory
        ? raw.treatmentCategory
        : undefined,
    notes: typeof raw.notes === 'string' && raw.notes ? raw.notes : undefined,
    consentAgreed: Boolean(raw.consentAgreed),
    status: (raw.status as AppointmentStatus) || 'pending',
    statusReason:
      typeof raw.statusReason === 'string' && raw.statusReason ? raw.statusReason : undefined,
    assignedDoctorName:
      typeof raw.assignedDoctorName === 'string' && raw.assignedDoctorName
        ? raw.assignedDoctorName
        : undefined,
    confirmedTimeSlot:
      typeof raw.confirmedTimeSlot === 'string' && raw.confirmedTimeSlot
        ? raw.confirmedTimeSlot
        : undefined,
    staffNotes: typeof raw.staffNotes === 'string' && raw.staffNotes ? raw.staffNotes : undefined,
    updatedByStaffUid:
      typeof raw.updatedByStaffUid === 'string' && raw.updatedByStaffUid
        ? raw.updatedByStaffUid
        : undefined,
    createdAt: formatFirestoreTimestamp(raw.createdAt, new Date().toISOString()),
    updatedAt: raw.updatedAt ? formatFirestoreTimestamp(raw.updatedAt) : undefined,
  };
}

/**
 * Public Clinic Configuration
 * Uses built-in clinic profile defaults when unauthenticated or when custom collection rules restrict public catalog reads.
 */
export async function fetchClinicPublic(): Promise<ClinicPublic> {
  await waitForAuthInit();
  if (!auth?.currentUser) {
    return INITIAL_CLINIC_PUBLIC;
  }
  try {
    const docRef = doc(db, 'clinicPublic', 'main');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as Record<string, unknown>;
      return {
        ...INITIAL_CLINIC_PUBLIC,
        ...(data as Partial<ClinicPublic>),
        id: snap.id,
        updatedAt: formatFirestoreTimestamp(data.updatedAt, INITIAL_CLINIC_PUBLIC.updatedAt),
      };
    }
  } catch {
    // Use default clinic profile when collection is restricted or not present
  }
  return INITIAL_CLINIC_PUBLIC;
}

export async function updateClinicPublicRecord(
  data: Partial<ClinicPublic>,
  staffProfile: StaffProfile
): Promise<ClinicPublic> {
  if (staffProfile.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can modify public clinic details.');
  }

  await waitForAuthInit();
  if (!auth?.currentUser) {
    throw new Error('Sign in with Firebase Auth first to save clinic configuration to Cloud Firestore.');
  }

  const targetPath = 'clinicPublic/main';
  const updated: ClinicPublic = {
    ...INITIAL_CLINIC_PUBLIC,
    ...stripUndefined(data as Record<string, unknown>),
    updatedAt: new Date().toISOString(),
  };

  try {
    const docRef = doc(db, 'clinicPublic', 'main');
    await setDoc(docRef, stripUndefined(updated as unknown as Record<string, unknown>), {
      merge: true,
    });
    emitStorageSyncNotice({
      target: 'firestore',
      operation: OperationType.UPDATE,
      path: targetPath,
      title: 'Saved to Cloud Firestore',
      detail: `Clinic configuration synced to Cloud Firestore (${targetPath}).`,
      authEmail: auth.currentUser.email || 'null (unauthenticated)',
    });
    return updated;
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.UPDATE, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }
}

/**
 * Doctors
 */
export async function fetchDoctors(): Promise<Doctor[]> {
  await waitForAuthInit();
  if (!auth?.currentUser) {
    return INITIAL_DOCTORS;
  }
  try {
    const snap = await getDocs(collection(db, 'doctors'));
    if (!snap.empty) {
      return snap.docs.map(d => ({ ...d.data(), id: d.id } as Doctor));
    }
  } catch {
    // Use default doctor list when collection is restricted or empty
  }
  return INITIAL_DOCTORS;
}

export async function saveDoctorRecord(
  doctor: Doctor,
  staffProfile: StaffProfile
): Promise<Doctor> {
  if (staffProfile.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can update doctor profiles.');
  }

  await waitForAuthInit();
  if (!auth?.currentUser) {
    throw new Error('Sign in with Firebase Auth first to save doctor profiles to Cloud Firestore.');
  }

  const targetPath = `doctors/${doctor.id}`;
  try {
    await setDoc(
      doc(db, 'doctors', doctor.id),
      stripUndefined(doctor as unknown as Record<string, unknown>),
      { merge: true }
    );
    emitStorageSyncNotice({
      target: 'firestore',
      operation: OperationType.WRITE,
      path: targetPath,
      title: 'Saved to Cloud Firestore',
      detail: `Doctor profile (${doctor.name}) saved to Cloud Firestore (${targetPath}).`,
      authEmail: auth.currentUser.email || 'null (unauthenticated)',
    });
    return doctor;
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.WRITE, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }
}

/**
 * Services
 */
export async function fetchServices(): Promise<Service[]> {
  await waitForAuthInit();
  if (!auth?.currentUser) {
    return INITIAL_SERVICES;
  }
  try {
    const snap = await getDocs(collection(db, 'services'));
    if (!snap.empty) {
      return snap.docs.map(d => ({ ...d.data(), id: d.id } as Service));
    }
  } catch {
    // Use default services list when collection is restricted or empty
  }
  return INITIAL_SERVICES;
}

/**
 * FAQs
 */
export async function fetchFaqs(): Promise<FAQ[]> {
  await waitForAuthInit();
  if (!auth?.currentUser) {
    return INITIAL_FAQS;
  }
  try {
    const snap = await getDocs(collection(db, 'faqs'));
    if (!snap.empty) {
      return snap.docs.map(d => ({ ...d.data(), id: d.id } as FAQ));
    }
  } catch {
    // Use default FAQs list when collection is restricted or empty
  }
  return INITIAL_FAQS;
}

/**
 * Generate a unique appointment reference ID (APD-YYYY-XXXX)
 */
export function generateAppointmentReferenceId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `APD-${new Date().getFullYear()}-${randomSuffix}`;
}

/**
 * Appointment Requests — Strictly Cloud Firestore
 */
export async function submitAppointmentRequest(payload: {
  referenceId?: string;
  patientName: string;
  contactNumber: string;
  preferredDate: string;
  preferredSlot: 'morning' | 'afternoon' | 'evening' | 'any';
  doctorId?: string;
  treatmentCategory?: string;
  notes?: string;
  consentAgreed: boolean;
}): Promise<AppointmentRequest> {
  const trimmedName = payload.patientName.trim();
  if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 100) {
    throw new Error('Please provide a valid patient name (2 - 100 characters).');
  }

  const normalizedPhone = payload.contactNumber.trim().replace(/-/g, ' ').replace(/\s+/g, ' ');
  const cleanedPhoneDigits = normalizedPhone.replace(/[\s+]/g, '');
  if (!/^[0-9]{10,13}$/.test(cleanedPhoneDigits) || !/^[0-9+ ]{10,15}$/.test(normalizedPhone)) {
    throw new Error('Please provide a valid 10-digit mobile number (digits, spaces, or + prefix only).');
  }

  if (!payload.preferredDate || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(payload.preferredDate)) {
    throw new Error('Please specify a valid appointment date.');
  }

  if (!['morning', 'afternoon', 'evening', 'any'].includes(payload.preferredSlot)) {
    throw new Error('Please select a valid time slot preference.');
  }

  if (!payload.consentAgreed) {
    throw new Error('You must consent to the privacy and appointment scheduling terms.');
  }

  const referenceId = payload.referenceId || generateAppointmentReferenceId();
  const targetPath = `appointmentRequests/${referenceId}`;
  const trimmedNotes = payload.notes ? payload.notes.trim().slice(0, 500) : '';

  const appointmentData: Record<string, unknown> = {
    patientName: String(trimmedName),
    contactNumber: String(normalizedPhone),
    preferredDate: String(payload.preferredDate),
    preferredSlot: String(payload.preferredSlot),
    consentAgreed: true,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  if (payload.doctorId) {
    appointmentData.doctorId = String(payload.doctorId).slice(0, 64);
  }
  if (payload.treatmentCategory) {
    appointmentData.treatmentCategory = String(payload.treatmentCategory).slice(0, 60);
  }
  if (trimmedNotes) {
    appointmentData.notes = String(trimmedNotes).slice(0, 500);
  }

  try {
    await setDoc(doc(db, 'appointmentRequests', referenceId), appointmentData);

    emitStorageSyncNotice({
      target: 'firestore',
      operation: OperationType.CREATE,
      path: targetPath,
      title: 'Saved to Cloud Firestore',
      detail: `Appointment request ${referenceId} saved to Cloud Firestore (${targetPath}).`,
      authEmail: auth?.currentUser?.email || 'null (unauthenticated)',
    });

    return {
      id: referenceId,
      patientName: trimmedName,
      contactNumber: normalizedPhone,
      preferredDate: payload.preferredDate,
      preferredSlot: payload.preferredSlot,
      doctorId: payload.doctorId || undefined,
      treatmentCategory: payload.treatmentCategory || undefined,
      notes: trimmedNotes || undefined,
      consentAgreed: true,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, targetPath, {
      showToast: true,
      customTitle: 'Cloud Firestore Write Failed',
    });
    throw err;
  }
}

/**
 * Real-time subscription to appointmentRequests collection strictly from Cloud Firestore
 */
export function subscribeToAppointmentRequests(
  onData: (requests: AppointmentRequest[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const targetPath = 'appointmentRequests';
  return onSnapshot(
    collection(db, 'appointmentRequests'),
    snapshot => {
      const remoteDocs = snapshot.docs
        .map(d => normalizeAppointmentDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(remoteDocs);
    },
    err => {
      const { code, message } = logFirestoreError(err, OperationType.LIST, targetPath);
      if (onError) {
        onError(new Error(`[${code}] ${message} (path: ${targetPath})`));
      }
    }
  );
}

/**
 * Fetch requests strictly from Cloud Firestore (getDocs)
 */
export async function fetchAppointmentRequests(
  staffProfile: StaffProfile
): Promise<AppointmentRequest[]> {
  if (!staffProfile || !staffProfile.isActive) {
    throw new Error('Unauthorized: Only active clinic staff can view patient appointment requests.');
  }

  const targetPath = 'appointmentRequests';
  await waitForAuthInit();

  try {
    const snap = await getDocs(collection(db, 'appointmentRequests'));
    return snap.docs
      .map(d => normalizeAppointmentDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.LIST, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }
}

/**
 * Update request status strictly in Cloud Firestore
 */
export async function updateAppointmentRequestStatus(
  requestId: string,
  updatePayload: {
    status: AppointmentStatus;
    statusReason?: string;
    assignedDoctorName?: string;
    confirmedTimeSlot?: string;
    staffNotes?: string;
  },
  staffProfile: StaffProfile
): Promise<AppointmentRequest> {
  if (!staffProfile || !staffProfile.isActive) {
    throw new Error('Unauthorized: Only active clinic staff can update appointment status.');
  }

  await waitForAuthInit();
  if (!auth?.currentUser) {
    throw new Error('Sign in with Firebase Auth first before saving appointment changes.');
  }

  const targetPath = `appointmentRequests/${requestId}`;
  const docRef = doc(db, 'appointmentRequests', requestId);

  let current: AppointmentRequest | undefined;
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      current = normalizeAppointmentDoc(snap.id, snap.data() as Record<string, unknown>);
    }
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.GET, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }

  if (!current) {
    throw new Error(`Appointment request ${requestId} was not found in Cloud Firestore.`);
  }

  const permittedTransitions: Record<AppointmentStatus, AppointmentStatus[]> = {
    pending: ['pending', 'confirmed', 'rejected', 'cancelled'],
    confirmed: ['confirmed', 'completed', 'cancelled', 'pending'],
    rejected: ['rejected', 'pending'],
    cancelled: ['cancelled', 'pending'],
    completed: ['completed'],
  };

  if (staffProfile.role !== 'admin') {
    if (current.status === 'completed' && updatePayload.status !== 'completed') {
      throw new Error('A completed appointment request cannot be altered except by an administrator.');
    }
    const allowed = permittedTransitions[current.status] || [];
    if (!allowed.includes(updatePayload.status)) {
      throw new Error(`Cannot change status directly from "${current.status}" to "${updatePayload.status}".`);
    }
  }

  const activeUid = auth.currentUser.uid;
  const updated: AppointmentRequest = {
    ...current,
    status: updatePayload.status,
    statusReason: 'statusReason' in updatePayload ? updatePayload.statusReason : current.statusReason,
    assignedDoctorName:
      'assignedDoctorName' in updatePayload
        ? updatePayload.assignedDoctorName
        : current.assignedDoctorName,
    confirmedTimeSlot:
      'confirmedTimeSlot' in updatePayload
        ? updatePayload.confirmedTimeSlot
        : current.confirmedTimeSlot,
    staffNotes: 'staffNotes' in updatePayload ? updatePayload.staffNotes : current.staffNotes,
    updatedByStaffUid: activeUid,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(
      docRef,
      {
        status: updated.status,
        statusReason: (updated.statusReason || '').slice(0, 300),
        assignedDoctorName: (updated.assignedDoctorName || '').slice(0, 100),
        confirmedTimeSlot: (updated.confirmedTimeSlot || '').slice(0, 50),
        staffNotes: (updated.staffNotes || '').slice(0, 500),
        updatedByStaffUid: activeUid.slice(0, 128),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    emitStorageSyncNotice({
      target: 'firestore',
      operation: OperationType.UPDATE,
      path: targetPath,
      title: 'Saved to Cloud Firestore',
      detail: `Appointment ${requestId} (${updated.status}) saved to Cloud Firestore (${targetPath}).`,
      authEmail: auth.currentUser.email || 'null (unauthenticated)',
    });
    return updated;
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.UPDATE, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }
}

/**
 * Delete request strictly from Cloud Firestore (Admin only)
 */
export async function deleteAppointmentRequestRecord(
  requestId: string,
  staffProfile: StaffProfile
): Promise<void> {
  if (staffProfile.role !== 'admin') {
    throw new Error('Unauthorized: Only administrators can delete appointment records.');
  }

  await waitForAuthInit();
  if (!auth?.currentUser) {
    throw new Error('Sign in with Firebase Auth first before deleting appointment records.');
  }

  const targetPath = `appointmentRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'appointmentRequests', requestId));
    emitStorageSyncNotice({
      target: 'firestore',
      operation: OperationType.DELETE,
      path: targetPath,
      title: 'Saved to Cloud Firestore',
      detail: `Deleted ${requestId} from Cloud Firestore (${targetPath}).`,
      authEmail: auth.currentUser.email || 'null (unauthenticated)',
    });
  } catch (err) {
    const { code, message } = logFirestoreError(err, OperationType.DELETE, targetPath);
    throw new Error(`[${code}] ${message} (path: ${targetPath})`);
  }
}
