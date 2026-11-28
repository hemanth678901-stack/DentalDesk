import React, { useState, useEffect } from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../firebase/config';
import { StaffProfile, Doctor } from '../../types';
import { updateClinicPublicRecord, saveDoctorRecord } from '../../firebase/db';
import { CheckCircle2, AlertCircle, Loader2, Lock } from 'lucide-react';

interface ClinicConfigManagerProps {
  staffProfile: StaffProfile;
  onOpenStaffModal?: () => void;
}

export const ClinicConfigManager: React.FC<ClinicConfigManagerProps> = ({
  staffProfile,
  onOpenStaffModal,
}) => {
  const { clinic, doctors, refreshClinicData } = useClinicData();
  const { isFirebaseAuthenticated, isAuthInitialized } = useAuth();
  const isAdmin = staffProfile.role === 'admin';
  const hasFirebaseUser = Boolean(isAuthInitialized && isFirebaseAuthenticated && auth?.currentUser);

  // Clinic profile form state
  const [clinicName, setClinicName] = useState(clinic?.clinicName || '');
  const [consultationFeeNote, setConsultationFeeNote] = useState(clinic?.consultationFeeNote || '');
  const [noticeBanner, setNoticeBanner] = useState(clinic?.noticeBanner || '');
  const [workingHours, setWorkingHours] = useState(clinic?.workingHours || '');
  const [primaryPhone, setPrimaryPhone] = useState(clinic?.primaryPhone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(clinic?.whatsappNumber || '');
  const [address, setAddress] = useState(clinic?.address || '');

  const [isSavingClinic, setIsSavingClinic] = useState(false);
  const [saveClinicSuccess, setSaveClinicSuccess] = useState(false);
  const [clinicError, setClinicError] = useState<string | null>(null);

  // Doctor editing state
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(doctors[0]?.id || '');
  const [isSavingDoctor, setIsSavingDoctor] = useState(false);
  const [doctorSuccess, setDoctorSuccess] = useState(false);
  const [doctorError, setDoctorError] = useState<string | null>(null);

  const activeDoctor = doctors.find(d => d.id === selectedDoctorId) || doctors[0];
  const [docName, setDocName] = useState(activeDoctor?.name || '');
  const [docQuals, setDocQuals] = useState(activeDoctor?.qualifications || '');
  const [docSpeciality, setDocSpeciality] = useState(activeDoctor?.speciality || '');
  const [docReg, setDocReg] = useState(activeDoctor?.regNumber || '');
  const [docApproved, setDocApproved] = useState(activeDoctor?.isApproved ?? true);

  useEffect(() => {
    if (clinic) {
      setClinicName(clinic.clinicName || '');
      setConsultationFeeNote(clinic.consultationFeeNote || '');
      setNoticeBanner(clinic.noticeBanner || '');
      setWorkingHours(clinic.workingHours || '');
      setPrimaryPhone(clinic.primaryPhone || '');
      setWhatsappNumber(clinic.whatsappNumber || '');
      setAddress(clinic.address || '');
    }
  }, [clinic]);

  useEffect(() => {
    if (doctors.length > 0 && !doctors.some(d => d.id === selectedDoctorId)) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId]);

  useEffect(() => {
    if (activeDoctor) {
      setDocName(activeDoctor.name || '');
      setDocQuals(activeDoctor.qualifications || '');
      setDocSpeciality(activeDoctor.speciality || '');
      setDocReg(activeDoctor.regNumber || '');
      setDocApproved(activeDoctor.isApproved ?? true);
    }
  }, [activeDoctor]);

  const handleDoctorSelect = (id: string) => {
    setSelectedDoctorId(id);
    setDoctorError(null);
    setDoctorSuccess(false);
  };

  const handleSaveClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!auth?.currentUser) {
      setClinicError('Sign in with Firebase Auth first');
      return;
    }
    setClinicError(null);
    setSaveClinicSuccess(false);

    if (!clinicName.trim() || !primaryPhone.trim() || !whatsappNumber.trim() || !address.trim()) {
      setClinicError('Clinic name, primary phone, WhatsApp number, and address are required.');
      return;
    }

    setIsSavingClinic(true);
    try {
      await updateClinicPublicRecord(
        {
          clinicName: clinicName.trim(),
          consultationFeeNote: consultationFeeNote.trim(),
          noticeBanner: noticeBanner.trim(),
          workingHours: workingHours.trim(),
          primaryPhone: primaryPhone.trim(),
          whatsappNumber: whatsappNumber.trim(),
          address: address.trim(),
        },
        staffProfile
      );
      setSaveClinicSuccess(true);
      await refreshClinicData();
      setTimeout(() => setSaveClinicSuccess(false), 3000);
    } catch (err) {
      setClinicError(err instanceof Error ? err.message : 'Failed to update clinic configuration');
    } finally {
      setIsSavingClinic(false);
    }
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !activeDoctor) return;
    if (!auth?.currentUser) {
      setDoctorError('Sign in with Firebase Auth first');
      return;
    }
    setDoctorError(null);
    setDoctorSuccess(false);

    if (!docName.trim() || !docQuals.trim() || !docSpeciality.trim()) {
      setDoctorError('Doctor name, qualifications, and speciality are required.');
      return;
    }

    setIsSavingDoctor(true);
    try {
      const updatedDoctor: Doctor = {
        ...activeDoctor,
        name: docName.trim(),
        qualifications: docQuals.trim(),
        speciality: docSpeciality.trim(),
        regNumber: docReg.trim(),
        isApproved: docApproved,
      };
      await saveDoctorRecord(updatedDoctor, staffProfile);
      setDoctorSuccess(true);
      await refreshClinicData();
      setTimeout(() => setDoctorSuccess(false), 3000);
    } catch (err) {
      setDoctorError(err instanceof Error ? err.message : 'Failed to save doctor profile');
    } finally {
      setIsSavingDoctor(false);
    }
  };

  return (
    <div className="space-y-6">
      {!hasFirebaseUser && (
        <div className="p-4 rounded-2xl bg-[#FEF3C7]/85 border border-[#F59E0B]/30 text-xs text-amber-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#B45309] shrink-0" />
            <span className="font-semibold">Sign in with Firebase Auth first</span>
            <span>to save clinic or doctor updates to Cloud Firestore.</span>
          </div>
          {onOpenStaffModal && (
            <button
              type="button"
              onClick={onOpenStaffModal}
              className="px-3.5 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#14B8A6] shrink-0"
            >
              Sign In
            </button>
          )}
        </div>
      )}

      {!isAdmin && (
        <div className="p-4 rounded-2xl bg-[#FEF3C7]/85 border border-[#F59E0B]/30 text-xs text-amber-950">
          <span className="font-semibold">View-Only Mode: </span>
          Signed in as Receptionist. Updating public clinic details or doctor credentials requires Administrator permissions.
        </div>
      )}

      {/* Public Clinic Information Editor */}
      <div className="dental-card p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-6">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Public Clinic Profile</h3>
            <p className="text-xs text-[#475569]">Contact details, consultation fee note, and operating hours</p>
          </div>
          {saveClinicSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
        </div>

        {clinicError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{clinicError}</span>
          </div>
        )}

        <form onSubmit={handleSaveClinic} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Clinic Name
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={clinicName}
                onChange={e => setClinicName(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Consultation Fee Note
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={consultationFeeNote}
                onChange={e => setConsultationFeeNote(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Primary Reception Phone
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={primaryPhone}
                onChange={e => setPrimaryPhone(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                WhatsApp Number
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={whatsappNumber}
                onChange={e => setWhatsappNumber(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Clinic Address
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Operating Timings
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={workingHours}
                onChange={e => setWorkingHours(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          {isAdmin && (
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingClinic || !hasFirebaseUser}
                title={!hasFirebaseUser ? 'Sign in with Firebase Auth first' : 'Save clinic profile'}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSavingClinic && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{hasFirebaseUser ? 'Save Clinic Profile' : 'Sign in with Firebase Auth first'}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Approved Doctors Manager */}
      <div className="dental-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] mb-6">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Doctor Profiles & Credentials</h3>
            <p className="text-xs text-[#475569]">Manage specialist qualifications and website approval status</p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]">
            {doctors.map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDoctorSelect(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  (activeDoctor?.id || selectedDoctorId) === d.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {d.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        {doctorError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{doctorError}</span>
          </div>
        )}

        {doctorSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Doctor profile updated.</span>
          </div>
        )}

        {activeDoctor && (
          <form onSubmit={handleSaveDoctor} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Doctor Name
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Qualifications
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={docQuals}
                  onChange={e => setDocQuals(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Speciality
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={docSpeciality}
                  onChange={e => setDocSpeciality(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={docReg}
                  onChange={e => setDocReg(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] disabled:opacity-60 focus:bg-white focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!isAdmin}
                  checked={docApproved}
                  onChange={e => setDocApproved(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E8F0] text-[#0F766E] focus:ring-[#0F766E]"
                />
                <span className="text-xs font-medium text-[#0F172A]">
                  Display on public booking site
                </span>
              </label>

              {isAdmin && (
                <button
                  type="submit"
                  disabled={isSavingDoctor || !hasFirebaseUser}
                  title={!hasFirebaseUser ? 'Sign in with Firebase Auth first' : 'Save doctor profile'}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSavingDoctor && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{hasFirebaseUser ? 'Save Doctor' : 'Sign in with Firebase Auth first'}</span>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
