import React, { useState, useEffect } from 'react';
import { AppointmentRequest, AppointmentStatus, StaffProfile } from '../../types';
import { useClinicData } from '../../context/ClinicDataContext';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../firebase/config';
import { updateAppointmentRequestStatus } from '../../firebase/db';
import { formatDisplayDateTime } from '../../utils/storage';
import {
  X,
  Phone,
  MessageCircle,
  AlertCircle,
  Loader2,
  Trash2,
  Lock,
} from 'lucide-react';

interface AppointmentDetailModalProps {
  request: AppointmentRequest | null;
  onClose: () => void;
  staffProfile: StaffProfile;
  onStatusUpdated: (updated: AppointmentRequest) => void;
  onDeleteRequest?: (requestId: string) => void;
  onOpenStaffModal?: () => void;
}

export const AppointmentDetailModal: React.FC<AppointmentDetailModalProps> = ({
  request,
  onClose,
  staffProfile,
  onStatusUpdated,
  onDeleteRequest,
  onOpenStaffModal,
}) => {
  const { doctors } = useClinicData();
  const { isFirebaseAuthenticated, isAuthInitialized } = useAuth();

  const [status, setStatus] = useState<AppointmentStatus>(request?.status || 'pending');
  const [assignedDoctorName, setAssignedDoctorName] = useState(request?.assignedDoctorName || '');
  const [confirmedTimeSlot, setConfirmedTimeSlot] = useState(request?.confirmedTimeSlot || '');
  const [staffNotes, setStaffNotes] = useState(request?.staffNotes || '');
  const [statusReason, setStatusReason] = useState(request?.statusReason || '');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const hasFirebaseUser = Boolean(isAuthInitialized && isFirebaseAuthenticated && auth?.currentUser);

  useEffect(() => {
    if (request) {
      setStatus(request.status);
      setAssignedDoctorName(request.assignedDoctorName || '');
      setConfirmedTimeSlot(request.confirmedTimeSlot || '');
      setStaffNotes(request.staffNotes || '');
      setStatusReason(request.statusReason || '');
      setErrorMessage(null);
      setConfirmingDelete(false);
    }
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [request, onClose]);

  if (!request) return null;

  const cleanPatientPhone = (request.contactNumber || '').replace(/[^0-9]/g, '');

  const handleSave = async () => {
    if (!auth?.currentUser) {
      setErrorMessage('Sign in with Firebase Auth first');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const updated = await updateAppointmentRequestStatus(
        request.id,
        {
          status,
          assignedDoctorName: assignedDoctorName.trim(),
          confirmedTimeSlot: confirmedTimeSlot.trim(),
          staffNotes: staffNotes.trim(),
          statusReason: statusReason.trim(),
        },
        staffProfile
      );
      onStatusUpdated(updated);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update request');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusBadge = (s: AppointmentStatus) => {
    switch (s) {
      case 'pending':
        return 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]/30';
      case 'confirmed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'completed':
        return 'bg-teal-50 text-[#0F766E] border-teal-200';
      case 'cancelled':
      case 'rejected':
        return 'bg-rose-50 text-rose-800 border-rose-200';
    }
  };

  const whatsappConfirmationText = `Hello ${request.patientName}, this is Apple Multi Speciality Dental Clinic regarding your appointment request ${request.id}. We would like to confirm your consultation for ${request.preferredDate} at ${confirmedTimeSlot || 'your requested slot'}.`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/35 backdrop-blur-xs"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Manage appointment request ${request.id}`}
    >
      {/* Right Slide-Over Drawer */}
      <div className="bg-white w-full max-w-lg h-full border-l border-[#E2E8F0] flex flex-col justify-between overflow-y-auto shadow-2xl">
        <div className="p-6 sm:p-8 space-y-6">
          {/* Drawer Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="text-lg font-bold font-mono tabular-nums text-[#0F766E]">
                  {request.id}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadge(
                    status
                  )}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-xs text-[#475569] font-mono tabular-nums">
                Submitted {formatDisplayDateTime(request.createdAt)}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-[#475569] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F4F8F7] transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!hasFirebaseUser && (
            <div className="p-3.5 rounded-xl bg-[#FEF3C7]/85 border border-[#F59E0B]/30 text-xs text-amber-950 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#B45309] shrink-0" />
                <span className="font-semibold">Sign in with Firebase Auth first</span>
              </div>
              {onOpenStaffModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStaffModal();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-[11px] font-semibold hover:bg-[#14B8A6] shrink-0"
                >
                  Sign In
                </button>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Patient Summary Section */}
          <div className="p-5 rounded-2xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[#0F172A]">{request.patientName}</div>
                <div className="text-xs font-mono tabular-nums text-[#475569] mt-0.5">
                  {request.contactNumber}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${cleanPatientPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:border-[#0F766E] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Call</span>
                </a>

                <a
                  href={`https://wa.me/${cleanPatientPhone}?text=${encodeURIComponent(whatsappConfirmationText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#14B8A6] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#475569] block">Requested Date</span>
                <span className="font-mono tabular-nums font-medium text-[#0F172A]">
                  {request.preferredDate} ({request.preferredSlot})
                </span>
              </div>
              <div>
                <span className="text-[#475569] block">Service / Concern</span>
                <span className="font-medium text-[#0F172A]">
                  {request.treatmentCategory || 'General Consultation'}
                </span>
              </div>
            </div>

            {request.notes && (
              <div className="pt-3 border-t border-[#E2E8F0] text-xs">
                <span className="text-[#475569] block mb-0.5">Patient Note</span>
                <p className="text-[#0F172A]">{request.notes}</p>
              </div>
            )}
          </div>

          {/* Coordinator Action Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Update Status
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as AppointmentStatus)}
                className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-medium text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E]"
              >
                <option value="pending">Pending Review</option>
                <option value="confirmed">Confirmed (Slot Verified)</option>
                <option value="completed">Completed (Visit Fulfilled)</option>
                <option value="cancelled">Cancelled</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Assign Specialist Doctor
              </label>
              <select
                value={assignedDoctorName}
                onChange={e => setAssignedDoctorName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E]"
              >
                <option value="">Select Attending Specialist</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.name}>
                    {d.name.split(' (')[0]} · {d.speciality.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Confirmed Time Slot
              </label>
              <input
                type="text"
                maxLength={50}
                value={confirmedTimeSlot}
                onChange={e => setConfirmedTimeSlot(e.target.value)}
                placeholder="e.g. 11:30 AM or 6:15 PM"
                className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Status Reason (Optional)
              </label>
              <input
                type="text"
                maxLength={300}
                value={statusReason}
                onChange={e => setStatusReason(e.target.value)}
                placeholder="e.g. Rescheduled by patient"
                className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Coordinator Notes
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={staffNotes}
                onChange={e => setStaffNotes(e.target.value)}
                placeholder="Record confirmation call notes..."
                className="w-full p-3 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-6 sm:p-8 border-t border-[#E2E8F0] bg-[#F4F8F7] flex items-center justify-between gap-3">
          <div>
            {staffProfile.role === 'admin' && onDeleteRequest && (
              confirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!hasFirebaseUser}
                    onClick={() => {
                      if (!auth?.currentUser) {
                        setErrorMessage('Sign in with Firebase Auth first');
                        return;
                      }
                      onDeleteRequest(request.id);
                      onClose();
                    }}
                    className="text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-3 py-1.5 rounded-lg"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="text-xs font-medium text-[#475569] hover:text-[#0F172A] px-2 py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!hasFirebaseUser}
                  onClick={() => setConfirmingDelete(true)}
                  title={!hasFirebaseUser ? 'Sign in with Firebase Auth first' : 'Delete request'}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 disabled:opacity-40 disabled:cursor-not-allowed py-1.5 px-2 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-white border border-transparent hover:border-[#E2E8F0] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !hasFirebaseUser}
              title={!hasFirebaseUser ? 'Sign in with Firebase Auth first' : 'Save changes to Cloud Firestore'}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{hasFirebaseUser ? 'Save Changes' : 'Sign in with Firebase Auth first'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
