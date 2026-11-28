import React, { useState, useEffect } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useClinicData } from '../../context/ClinicDataContext';
import {
  auth,
  db,
  CLINIC_PHONE,
  CLINIC_WHATSAPP,
  emitStorageSyncNotice,
  logFirestoreError,
} from '../../firebase/config';
import { generateAppointmentReferenceId } from '../../firebase/db';
import { AppointmentRequest, OperationType, TimeSlot } from '../../types';
import {
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  X,
  MessageCircle,
  Send,
  Loader2,
  Clock,
  Sparkles,
  Shield,
  HeartHandshake,
  Stethoscope,
  Smile,
  Check,
  FileText,
  Copy,
  RotateCcw,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedDoctorId?: string;
  preselectedCategory?: string;
  onOpenPrivacyModal?: () => void;
}

function getLocalDateOffsetString(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const SERVICE_FEE_MAP: Record<string, string> = {
  General: '₹300 Consult',
  Restorative: '₹300 Consult · Implants',
  Endodontics: '₹300 Consult · Root Canal',
  Periodontics: '₹300 Consult · Laser Gum',
  Cosmetic: '₹300 Consult · Smile Design',
  Orthodontics: '₹300 Consult · Aligners',
  'Pediatric & Preventive': '₹300 Consult · Kids Care',
};

const QUICK_SYMPTOMS = [
  'Toothache / Sensitivity',
  'Routine Checkup & Scaling',
  'Root Canal Inquiry',
  'Dental Implant / Crown',
  'Braces / Clear Aligners',
  'Child Dental Visit',
];

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  preselectedDoctorId,
  preselectedCategory,
  onOpenPrivacyModal,
}) => {
  const { clinic, doctors, services, language, t } = useClinicData();

  const [patientName, setPatientName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [preferredDate, setPreferredDate] = useState(getLocalDateOffsetString(0));
  const [preferredSlot, setPreferredSlot] = useState<TimeSlot>('morning');
  const [doctorId, setDoctorId] = useState<string>('');
  const [treatmentCategory, setTreatmentCategory] = useState<string>('General');
  const [notes, setNotes] = useState('');
  // Must be false initially so the patient reads and explicitly checks the Terms & Conditions
  const [consentAgreed, setConsentAgreed] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<AppointmentRequest | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const todayString = getLocalDateOffsetString(0);
  const tomorrowString = getLocalDateOffsetString(1);
  const dayAfterString = getLocalDateOffsetString(2);

  useEffect(() => {
    if (!isOpen) return;
    setDoctorId(preselectedDoctorId || '');
    setTreatmentCategory(preselectedCategory || 'General');
    if (!preferredDate) {
      setPreferredDate(getLocalDateOffsetString(0));
    }
    setErrorMessage(null);
  }, [isOpen, preselectedDoctorId, preselectedCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        resetAndClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const approvedDoctors = doctors.filter(d => d.isApproved);

  const getServiceIcon = (category: string) => {
    switch (category) {
      case 'Restorative':
        return <Shield className="w-4 h-4" />;
      case 'Endodontics':
        return <Stethoscope className="w-4 h-4" />;
      case 'Periodontics':
        return <HeartHandshake className="w-4 h-4" />;
      case 'Cosmetic':
        return <Sparkles className="w-4 h-4" />;
      case 'Orthodontics':
        return <Smile className="w-4 h-4" />;
      default:
        return <Stethoscope className="w-4 h-4" />;
    }
  };

  const selectableServices = [
    {
      id: 'general-consult',
      category: 'General',
      label: language === 'te' ? 'సాధారణ దంత పరీక్ష' : 'General Dental Consultation',
      priceTag: '₹300',
      duration: '20 mins',
    },
    ...services.map(s => ({
      id: s.id,
      category: s.category,
      label: language === 'te' && s.nameTe ? s.nameTe : s.name.split(' (')[0],
      priceTag: SERVICE_FEE_MAP[s.category] || '₹300 Consult',
      duration: s.durationEstimate.split(' (')[0],
    })),
  ];

  const timeSlots: { id: TimeSlot; label: string; sub: string; icon: React.ReactNode }[] = [
    { id: 'morning', label: 'Morning', sub: '10:00 AM – 1:30 PM', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'afternoon', label: 'Afternoon', sub: '1:30 PM – 4:00 PM', icon: <Sunset className="w-3.5 h-3.5" /> },
    { id: 'evening', label: 'Evening', sub: '5:00 PM – 9:00 PM', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'any', label: 'Flexible', sub: 'Earliest Available', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  const handleSymptomToggle = (symptom: string) => {
    if (notes.includes(symptom)) {
      const updated = notes
        .split(', ')
        .filter(part => part.trim() !== symptom)
        .join(', ');
      setNotes(updated);
    } else {
      setNotes(prev => (prev.trim() ? `${prev.trim()}, ${symptom}` : symptom));
    }
  };

  const handleCopyRefId = (refId: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(refId).catch(() => {});
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  const resetAndClose = () => {
    setPatientName('');
    setContactNumber('');
    setPreferredDate(getLocalDateOffsetString(0));
    setPreferredSlot('morning');
    setDoctorId('');
    setTreatmentCategory('General');
    setNotes('');
    setConsentAgreed(false);
    setSubmittedRequest(null);
    setErrorMessage(null);
    onClose();
  };

  const handleBookAnother = () => {
    setPatientName('');
    setContactNumber('');
    setNotes('');
    setConsentAgreed(false);
    setSubmittedRequest(null);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = patientName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setErrorMessage('Please enter the patient full name (at least 2 letters).');
      return;
    }

    const normalizedPhone = contactNumber.trim().replace(/-/g, ' ').replace(/\s+/g, ' ');
    const cleanedDigits = normalizedPhone.replace(/[^0-9]/g, '');
    if (cleanedDigits.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!preferredDate) {
      setErrorMessage('Please choose your preferred appointment date.');
      return;
    }

    if (!consentAgreed) {
      setErrorMessage(
        'Please read the Important Terms & Conditions and tick the checkbox below before submitting.'
      );
      return;
    }

    const referenceId = generateAppointmentReferenceId();
    const targetPath = `appointmentRequests/${referenceId}`;
    const trimmedNotes = notes.trim().slice(0, 500);
    const effectiveCategory = treatmentCategory === 'General' ? undefined : treatmentCategory;

    const appointmentData: Record<string, unknown> = {
      patientName: String(trimmedName),
      contactNumber: String(normalizedPhone),
      preferredDate: String(preferredDate),
      preferredSlot: String(preferredSlot),
      consentAgreed: true,
      status: 'pending',
      createdAt: serverTimestamp(),
    };
    if (doctorId) {
      appointmentData.doctorId = String(doctorId).slice(0, 64);
    }
    if (effectiveCategory) {
      appointmentData.treatmentCategory = String(effectiveCategory).slice(0, 60);
    }
    if (trimmedNotes) {
      appointmentData.notes = String(trimmedNotes).slice(0, 500);
    }

    setIsSubmitting(true);
    try {
      await setDoc(doc(db, 'appointmentRequests', referenceId), appointmentData);

      emitStorageSyncNotice({
        target: 'firestore',
        operation: OperationType.CREATE,
        path: targetPath,
        title: 'Appointment Request Submitted! (Saved to Cloud Firestore)',
        detail: `Booking ${referenceId} for ${trimmedName} on ${preferredDate} (${preferredSlot}) saved to ${targetPath}.`,
        authEmail: auth?.currentUser?.email || 'null (unauthenticated)',
      });

      setSubmittedRequest({
        id: referenceId,
        patientName: trimmedName,
        contactNumber: normalizedPhone,
        preferredDate,
        preferredSlot,
        doctorId: doctorId || undefined,
        treatmentCategory: effectiveCategory,
        notes: trimmedNotes || undefined,
        consentAgreed: true,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    } catch (error: any) {
      const { code, message } = logFirestoreError(error, OperationType.CREATE, targetPath, {
        showToast: true,
        customTitle: 'Cloud Firestore Write Failed',
      });
      alert('Firestore Error: ' + (error?.message || message));
      setErrorMessage(`[${code}] ${message} (path: ${targetPath})`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const phone = clinic?.primaryPhone || CLINIC_PHONE;
  const whatsappNumber = clinic?.whatsappNumber || CLINIC_WHATSAPP;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-[#0F172A]/50 backdrop-blur-xs overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.formTitle}
    >
      <div className="dental-card max-w-2xl w-full overflow-hidden relative my-4 sm:my-8 bg-white">
        {/* Patterned Deep Ocean Teal Modal Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0F766E] via-[#0D6B63] to-[#115E59] text-white px-6 py-5 sm:px-8 sm:py-6">
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.04] pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <pattern id="modal-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="1.25" fill="#FFFFFF" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#modal-dots)" />
          </svg>

          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#FEF3C7]">
                  Apple Multi-Speciality Dental Clinic
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-mono tabular-nums font-bold">
                  ₹300 Consult
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {submittedRequest ? t.requestSuccessTitle : t.formTitle}
              </h2>
              <p className="text-xs text-teal-50/90">
                {submittedRequest
                  ? 'Your provisional appointment request has been saved to Cloud Firestore.'
                  : 'Complete your details below and accept the clinic terms to reserve your slot.'}
              </p>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="text-white/80 hover:text-white p-1.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors shrink-0"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {submittedRequest ? (
          /* Animated Success Celebration + Tactile Confirmation Receipt View */
          <div className="p-6 sm:p-8 space-y-6 bg-white animate-success-card">
            {/* Inline Confirmation Toast Banner inside Modal */}
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex items-center justify-between gap-3 animate-toast-slide-up"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-xl bg-[#0F766E] text-[#FEF3C7] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div className="text-xs">
                  <span className="font-bold text-[#0F172A] block">
                    Appointment Submitted Successfully!
                  </span>
                  <span className="text-[#475569]">
                    Saved to Cloud Firestore (<code className="font-mono text-[#0F766E]">appointmentRequests/{submittedRequest.id}</code>)
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-[11px] font-mono font-bold text-[#0F766E] shrink-0">
                Verified
              </span>
            </div>

            {/* Celebratory Animated Checkmark Hero + Reference Badge */}
            <div className="p-6 rounded-2xl bg-[#F4F8F7] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center shrink-0">
                  <span className="absolute inset-0 rounded-2xl bg-[#14B8A6]/30 animate-success-ring pointer-events-none" />
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#115E59] text-[#FEF3C7] flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(15,118,110,0.4)] animate-success-badge">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6L9 17l-5-5" className="animate-checkmark-draw" />
                    </svg>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569] block">
                    {t.requestRefIdLabel}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-2xl font-bold font-mono tabular-nums text-[#0F766E]">
                      {submittedRequest.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRefId(submittedRequest.id)}
                      className="p-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0F766E] text-[#475569] hover:text-[#0F766E] transition-colors"
                      title="Copy Reference ID"
                    >
                      {copiedRef ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/30">
                Pending Reception Confirmation
              </span>
            </div>

            {/* Patient & Slot Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#F4F8F7]/60 border border-[#E2E8F0] text-xs">
              <div>
                <span className="text-[#475569] block">Patient Name</span>
                <span className="font-bold text-[#0F172A] mt-0.5 block">
                  {submittedRequest.patientName}
                </span>
              </div>
              <div>
                <span className="text-[#475569] block">Mobile Number</span>
                <span className="font-mono tabular-nums font-bold text-[#0F172A] mt-0.5 block">
                  {submittedRequest.contactNumber}
                </span>
              </div>
              <div>
                <span className="text-[#475569] block">Preferred Date</span>
                <span className="font-mono tabular-nums font-bold text-[#0F172A] mt-0.5 block">
                  {submittedRequest.preferredDate}
                </span>
              </div>
              <div>
                <span className="text-[#475569] block">Session Window</span>
                <span className="font-bold text-[#0F766E] capitalize mt-0.5 block">
                  {submittedRequest.preferredSlot}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {t.requestSuccessDesc}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                  `Hello Apple Dental Clinic, I have submitted an online appointment request for ${submittedRequest.patientName} (Ref: ${submittedRequest.id}) for date ${submittedRequest.preferredDate} (${submittedRequest.preferredSlot}). Please let me know slot confirmation.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-white bg-[#0F766E] hover:bg-[#14B8A6] transition-colors text-xs sm:text-sm shadow-[0_6px_16px_rgba(15,118,110,0.22)]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Share on WhatsApp</span>
              </a>

              <a
                href={`tel:${cleanPhone}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-bold text-[#0F172A] bg-white border border-[#E2E8F0] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors text-xs sm:text-sm"
              >
                <Phone className="w-4 h-4 text-[#0F766E]" />
                <span>Call Reception</span>
              </a>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBookAnother}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:text-[#14B8A6] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Submit Another Request</span>
              </button>

              <button
                type="button"
                onClick={resetAndClose}
                className="py-2 px-4 rounded-xl font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F8F7] border border-[#E2E8F0] transition-colors text-xs"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>
        ) : (
          /* Patient Appointment Request Form with Explicit Terms & Conditions */
          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* 1. Patient Contact Information */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#0F766E] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                  1
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  Patient Contact Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    {t.patientNameLabel} <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={patientName}
                      onChange={e => setPatientName(e.target.value)}
                      placeholder={t.patientNamePlaceholder}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    {t.contactNumberLabel} <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      maxLength={15}
                      value={contactNumber}
                      onChange={e => setContactNumber(e.target.value)}
                      placeholder={t.contactNumberPlaceholder}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Treatment & Specialist Selection */}
            <div className="space-y-3.5 pt-4 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#0F766E] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                    Select Dental Treatment & Specialist
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-[#0F766E]">Tap to select</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectableServices.map(item => {
                  const isSelected = treatmentCategory === item.category;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTreatmentCategory(item.category)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6]'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-[#0F766E] text-white' : 'bg-[#F4F8F7] text-[#0F766E]'
                        }`}
                      >
                        {getServiceIcon(item.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-[#0F172A] truncate">
                            {item.label}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[#475569] mt-0.5">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock className="w-3 h-3 text-[#0F766E]" />
                            {item.duration}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums font-semibold text-[#0F766E]">
                            {item.priceTag}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  {t.doctorPreferenceLabel}
                </label>
                <select
                  value={doctorId}
                  onChange={e => setDoctorId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                >
                  <option value="">Any Available Dental Specialist</option>
                  {approvedDoctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name.split(' (')[0]} · {d.speciality.split(',')[0]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Date, Session Window & Notes */}
            <div className="space-y-3.5 pt-4 border-t border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#0F766E] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                  3
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  Preferred Date, Session & Symptoms
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    {t.preferredDateLabel} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={todayString}
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                  />
                </div>

                <div className="sm:col-span-6 flex items-center gap-1.5">
                  {[
                    { label: 'Today', value: todayString },
                    { label: 'Tomorrow', value: tomorrowString },
                    { label: 'Day After', value: dayAfterString },
                  ].map(q => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => setPreferredDate(q.value)}
                      className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border transition-colors ${
                        preferredDate === q.value
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F4F8F7] text-[#475569] border-[#E2E8F0] hover:border-[#14B8A6]'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Session Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {timeSlots.map(slot => {
                  const active = preferredSlot === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setPreferredSlot(slot.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                        <span className={active ? 'text-[#0F766E]' : ''}>{slot.label}</span>
                        <span className="text-[#0F766E]">{slot.icon}</span>
                      </div>
                      <span className="block text-[10px] font-mono tabular-nums text-[#475569] mt-0.5 truncate">
                        {slot.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Symptoms & Notes */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-[#0F172A]">
                  {t.notesLabel} <span className="font-normal text-[#475569]">(Optional — tap a tag or describe below)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SYMPTOMS.map(sym => {
                    const active = notes.includes(sym);
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => handleSymptomToggle(sym)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          active
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-[#F4F8F7] text-[#475569] border-[#E2E8F0] hover:border-[#14B8A6]'
                        }`}
                      >
                        {active ? `✓ ${sym}` : `+ ${sym}`}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="w-full p-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                />
              </div>
            </div>

            {/* 4. Important Clinic Terms & Conditions + Mandatory Consent Checkbox */}
            <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#0F766E] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                    4
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0F766E]" />
                    <span>Important Terms & Conditions</span>
                  </h3>
                </div>
                {onOpenPrivacyModal && (
                  <button
                    type="button"
                    onClick={onOpenPrivacyModal}
                    className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                  >
                    Full Privacy Policy
                  </button>
                )}
              </div>

              {/* Scrollable / Readable Terms Box */}
              <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-2 text-xs text-[#475569] leading-relaxed">
                <div className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#0F766E] shrink-0">1.</span>
                  <span>
                    <strong className="text-[#0F172A]">Provisional Slot Hold:</strong> Submitting this form registers a provisional booking request (<code className="font-mono text-[#0F766E]">status: pending</code>). Your exact chairside time is confirmed via phone or WhatsApp by our reception desk based on specialist availability.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#0F766E] shrink-0">2.</span>
                  <span>
                    <strong className="text-[#0F172A]">Consultation Fee (₹300):</strong> Standard dental consultation and oral examination fee is ₹300, payable directly at the clinic reception. Any diagnostic X-rays or clinical procedures are explained and quoted transparently before treatment.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#0F766E] shrink-0">3.</span>
                  <span>
                    <strong className="text-[#0F172A]">Punctuality & Rescheduling:</strong> Please arrive 10 minutes before your confirmed slot. Kindly notify the clinic at least 2 hours in advance if you wish to reschedule or cancel.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#0F766E] shrink-0">4.</span>
                  <span>
                    <strong className="text-[#0F172A]">Data & Communication Consent:</strong> You authorize Apple Multi-Speciality Dental Clinic to store your appointment details in Cloud Firestore and contact you via phone/WhatsApp regarding your visit.
                  </span>
                </div>
              </div>

              {/* Mandatory Checkbox */}
              <label
                className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-xl border transition-all ${
                  consentAgreed
                    ? 'bg-teal-50/60 border-[#0F766E] ring-1 ring-[#0F766E]'
                    : 'bg-white border-[#E2E8F0] hover:border-[#0F766E]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={e => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#0F766E] focus:ring-[#0F766E] shrink-0"
                />
                <span className="text-xs font-semibold text-[#0F172A] leading-relaxed">
                  I have read and agree to the Important Terms & Conditions above, the ₹300 consultation fee policy, and consent to be contacted via phone/WhatsApp to confirm my slot. <span className="text-rose-600">*</span>
                </span>
              </label>
            </div>

            {/* Form Footer Buttons */}
            <div className="pt-4 border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F8F7] border border-[#E2E8F0] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#0F766E] hover:bg-[#14B8A6] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_6px_16px_rgba(15,118,110,0.25)] cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.submittingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{t.submitRequestBtn}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
