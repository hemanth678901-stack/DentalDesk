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
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Phone,
  Loader2,
  Calendar,
  RotateCcw,
  Sparkles,
  Shield,
  HeartHandshake,
  Stethoscope,
  Smile,
  Clock,
  Check,
  User,
  Sun,
  Sunset,
  Moon,
  Copy,
  UserCheck,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

interface PatientBookingCardProps {
  preselectedDoctorId?: string;
  preselectedCategory?: string;
}

function getLocalDateOffsetString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return 'Select a date';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const SERVICE_META_MAP: Record<
  string,
  { priceTag: string; shortTitle: string; badge: string }
> = {
  General: {
    priceTag: '₹300',
    shortTitle: 'General Dental Checkup',
    badge: 'Standard Consult',
  },
  Restorative: {
    priceTag: '₹300 Consult · Implants',
    shortTitle: 'Dental Implants & Crowns',
    badge: 'Prosthodontics',
  },
  Endodontics: {
    priceTag: '₹300 Consult · Root Canal',
    shortTitle: 'Painless Root Canal (RCT)',
    badge: 'Single-Sitting RCT',
  },
  Periodontics: {
    priceTag: '₹300 Consult · Laser Care',
    shortTitle: 'Laser Gum & Ultrasonic Scaling',
    badge: 'Gum & Hygiene',
  },
  Cosmetic: {
    priceTag: '₹300 Consult · Smile Design',
    shortTitle: 'Smile Design & Whitening',
    badge: 'Aesthetic Dentistry',
  },
  Orthodontics: {
    priceTag: '₹300 Consult · Aligners',
    shortTitle: 'Clear Aligners & Braces',
    badge: 'Orthodontics',
  },
  'Pediatric & Preventive': {
    priceTag: '₹300 Consult · Kids Care',
    shortTitle: 'Pediatric & Preventive Care',
    badge: 'Child Friendly',
  },
};

const QUICK_SYMPTOMS = [
  'Toothache / Sensitivity',
  'Routine Checkup & Scaling',
  'Root Canal / Crown Inquiry',
  'Missing Tooth / Implant',
  'Braces / Clear Aligners',
  'Wisdom Tooth Pain',
];

export const PatientBookingCard: React.FC<PatientBookingCardProps> = ({
  preselectedDoctorId,
  preselectedCategory,
}) => {
  const { clinic, doctors, services, language, t } = useClinicData();

  const [treatmentCategory, setTreatmentCategory] = useState<string>(
    preselectedCategory || 'General'
  );
  const [doctorId, setDoctorId] = useState<string>(preselectedDoctorId || '');
  const [preferredDate, setPreferredDate] = useState<string>(getLocalDateOffsetString(0));
  const [preferredSlot, setPreferredSlot] = useState<TimeSlot>('morning');
  const [patientName, setPatientName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<AppointmentRequest | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const todayString = getLocalDateOffsetString(0);
  const tomorrowString = getLocalDateOffsetString(1);
  const dayAfterString = getLocalDateOffsetString(2);

  useEffect(() => {
    if (preselectedDoctorId !== undefined && preselectedDoctorId !== '') {
      setDoctorId(preselectedDoctorId);
      setSubmittedRequest(null);
    }
  }, [preselectedDoctorId]);

  useEffect(() => {
    if (preselectedCategory !== undefined && preselectedCategory !== '') {
      setTreatmentCategory(preselectedCategory);
      setSubmittedRequest(null);
    }
  }, [preselectedCategory]);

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
      label:
        language === 'te'
          ? 'సాధారణ దంత పరీక్ష'
          : SERVICE_META_MAP.General.shortTitle,
      priceTag: SERVICE_META_MAP.General.priceTag,
      duration: '20–30 mins',
      badge: SERVICE_META_MAP.General.badge,
    },
    ...services.map(s => {
      const meta = SERVICE_META_MAP[s.category];
      return {
        id: s.id,
        category: s.category,
        label:
          language === 'te' && s.nameTe
            ? s.nameTe
            : meta?.shortTitle || s.name.split(' (')[0],
        priceTag: meta?.priceTag || '₹300 Consult',
        duration: s.durationEstimate.split(' (')[0],
        badge: meta?.badge || s.category,
      };
    }),
  ];

  const timeSlots: {
    id: TimeSlot;
    label: string;
    sub: string;
    detail: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'morning',
      label: 'Morning Session',
      sub: '10:00 AM – 1:30 PM',
      detail: 'Ideal for surgical & root canal care',
      icon: <Sun className="w-4 h-4" />,
    },
    {
      id: 'afternoon',
      label: 'Afternoon Window',
      sub: '1:30 PM – 4:00 PM',
      detail: 'Prioritized for urgent / walk-in consults',
      icon: <Sunset className="w-4 h-4" />,
    },
    {
      id: 'evening',
      label: 'Evening Session',
      sub: '5:00 PM – 9:00 PM',
      detail: 'Popular after-work & family slots',
      icon: <Moon className="w-4 h-4" />,
    },
    {
      id: 'any',
      label: 'Flexible / Earliest',
      sub: 'Any Available Window',
      detail: 'Reception assigns fastest open chair',
      icon: <Sparkles className="w-4 h-4" />,
    },
  ];

  const selectedServiceItem =
    selectableServices.find(s => s.category === treatmentCategory) || selectableServices[0];
  const selectedDoctorObj = approvedDoctors.find(d => d.id === doctorId);
  const selectedSlotObj = timeSlots.find(s => s.id === preferredSlot) || timeSlots[0];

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = patientName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setErrorMessage('Please enter the patient full name (at least 2 characters).');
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
      setErrorMessage('Please check the consent box below to submit your request.');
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
        title: 'Saved to Cloud Firestore',
        detail: `Appointment request ${referenceId} saved to Cloud Firestore (${targetPath}).`,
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

  const handleReset = () => {
    setPatientName('');
    setContactNumber('');
    setNotes('');
    setConsentAgreed(true);
    setErrorMessage(null);
    setSubmittedRequest(null);
  };

  const phone = clinic?.primaryPhone || CLINIC_PHONE;
  const whatsappNumber = clinic?.whatsappNumber || CLINIC_WHATSAPP;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div id="patient-booking-card" className="w-full scroll-mt-24">
      {submittedRequest ? (
        /* Tactile Confirmation Receipt Card (Full-Width Boarding Pass Layout) */
        <div className="dental-card overflow-hidden max-w-4xl mx-auto">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0F766E] via-[#0D6B63] to-[#115E59] text-white p-6 sm:p-8">
            <svg
              className="absolute inset-0 w-full h-full opacity-[0.04] pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <pattern id="receipt-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="1.25" fill="#FFFFFF" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#receipt-dots)" />
            </svg>

            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 text-[#FEF3C7] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                    <span>Saved to Cloud Firestore</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {t.requestSuccessTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-teal-50/90">
                    Our reception desk at MVP Colony has received your slot request.
                  </p>
                </div>
              </div>

              {/* Bold APD-2026-XXXX Reference Badge with Copy Action */}
              <div className="bg-white/12 border border-white/25 rounded-2xl px-5 py-3.5 text-left sm:text-right shrink-0">
                <span className="text-[10px] uppercase tracking-widest text-teal-100 block">
                  {t.requestRefIdLabel}
                </span>
                <div className="flex items-center sm:justify-end gap-2 mt-0.5">
                  <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#FEF3C7]">
                    {submittedRequest.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyRefId(submittedRequest.id)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    title="Copy Reference ID"
                  >
                    {copiedRef ? <Check className="w-3.5 h-3.5 text-[#FEF3C7]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 bg-white">
            {/* Ticket / Receipt Details Grid */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#475569]">Booking Status:</span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/30">
                    Pending Front-Desk Confirmation Call
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[#0F766E] font-semibold">
                  Consultation Fee: ₹300 (Pay at Clinic)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs sm:text-sm">
                <div>
                  <span className="text-xs text-[#475569] block">Patient Name</span>
                  <span className="font-bold text-[#0F172A] mt-1 block">
                    {submittedRequest.patientName}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#475569] block">Mobile Number</span>
                  <span className="font-mono tabular-nums font-bold text-[#0F172A] mt-1 block">
                    {submittedRequest.contactNumber}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#475569] block">Requested Date</span>
                  <span className="font-mono tabular-nums font-bold text-[#0F172A] mt-1 block">
                    {formatReadableDate(submittedRequest.preferredDate)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#475569] block">Preferred Session</span>
                  <span className="font-bold text-[#0F766E] capitalize mt-1 block">
                    {submittedRequest.preferredSlot}
                  </span>
                </div>
              </div>

              {(submittedRequest.treatmentCategory || submittedRequest.notes) && (
                <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[#475569] block">Selected Treatment</span>
                    <span className="font-semibold text-[#0F172A] mt-0.5 block">
                      {submittedRequest.treatmentCategory || 'General Dental Consultation'}
                    </span>
                  </div>
                  {submittedRequest.notes && (
                    <div>
                      <span className="text-[#475569] block">Patient Notes / Symptoms</span>
                      <span className="font-medium text-[#0F172A] mt-0.5 block">
                        {submittedRequest.notes}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Clean "Share on WhatsApp" and "Call Reception" Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    `Hello Apple Dental Clinic, I submitted an appointment request for ${submittedRequest.patientName} (Ref: ${submittedRequest.id}) on ${submittedRequest.preferredDate} (${submittedRequest.preferredSlot}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#0F766E] hover:bg-[#14B8A6] transition-colors whitespace-nowrap shadow-[0_6px_16px_rgba(15,118,110,0.22)]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>

                <a
                  href={`tel:${cleanPhone}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-xs sm:text-sm font-bold text-[#0F172A] bg-white border border-[#E2E8F0] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#0F766E]" />
                  <span>Call Reception ({phone})</span>
                </a>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F766E] py-2 px-3 rounded-xl hover:bg-[#F4F8F7] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Book Another Appointment</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 12-Column Interactive Appointment Booking Studio */
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* LEFT 8 COLUMNS: Interactive 3-Step Patient Selection Workspace */}
          <div className="lg:col-span-8 dental-card p-6 sm:p-8 space-y-8 bg-white">
            {/* Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0F766E] block">
                  Online Chairside Reservation
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
                  {t.formTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold font-mono tabular-nums">
                  <span>Standard Consult · ₹300</span>
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* STEP 01: Interactive Visual Treatment Cards & Specialist Selection */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#0F766E] text-white font-mono text-xs font-bold flex items-center justify-center">
                    01
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    Select Dental Treatment or Consultation
                  </h3>
                </div>
                <span className="text-xs font-medium text-[#475569]">
                  All visits include digital oral screening
                </span>
              </div>

              {/* 2- to 3-Column Selectable Treatment Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectableServices.map(item => {
                  const isSelected = treatmentCategory === item.category;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTreatmentCategory(item.category)}
                      className={`group relative p-4 rounded-2xl border text-left transition-all duration-150 flex items-start gap-3.5 ${
                        isSelected
                          ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E] shadow-[0_6px_18px_rgba(15,118,110,0.10)]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6] hover:bg-[#F4F8F7]/60'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-[#F4F8F7] text-[#0F766E] group-hover:bg-teal-50'
                        }`}
                      >
                        {getServiceIcon(item.category)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[#0F172A] leading-snug">
                            {item.label}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform duration-150 ${
                              isSelected
                                ? 'bg-[#0F766E] text-white scale-100'
                                : 'border border-[#E2E8F0] text-transparent scale-90'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#475569]">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock className="w-3 h-3 text-[#0F766E]" />
                            {item.duration}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums font-bold text-[#0F766E]">
                            {item.priceTag}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Specialist Doctor Selector Pills/Cards */}
              <div className="pt-2 space-y-2.5">
                <label className="block text-xs font-bold text-[#0F172A]">
                  {t.doctorPreferenceLabel} <span className="font-normal text-[#475569]">(Optional)</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDoctorId('')}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      doctorId === ''
                        ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E]'
                        : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        doctorId === ''
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#F4F8F7] text-[#0F766E]'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-[#0F172A] truncate">
                        Any Available Specialist
                      </span>
                      <span className="block text-[11px] text-[#475569] truncate">
                        Fastest slot assignment
                      </span>
                    </div>
                  </button>

                  {approvedDoctors.map(docItem => {
                    const isDocSelected = doctorId === docItem.id;
                    const shortName = docItem.name.split(' (')[0];
                    const shortSpec = docItem.speciality.split(',')[0];
                    const initials = shortName
                      .replace('Dr. ', '')
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .slice(0, 2);

                    return (
                      <button
                        key={docItem.id}
                        type="button"
                        onClick={() => setDoctorId(docItem.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                          isDocSelected
                            ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E]'
                            : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6]'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                            isDocSelected
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-[#F4F8F7] text-[#0F766E]'
                          }`}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-[#0F172A] truncate">
                            {shortName}
                          </span>
                          <span className="block text-[11px] text-[#475569] truncate">
                            {shortSpec} · {docItem.experienceYears}+ yrs
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* STEP 02: Preferred Date & Time Window */}
            <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#0F766E] text-white font-mono text-xs font-bold flex items-center justify-center">
                    02
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    Choose Preferred Date & Session Window
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#0F766E]">
                  {formatReadableDate(preferredDate)}
                </span>
              </div>

              {/* Quick Date Selector Buttons + Custom Calendar Input */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-7 flex flex-wrap items-center gap-2">
                  {[
                    { label: 'Today', value: todayString },
                    { label: 'Tomorrow', value: tomorrowString },
                    { label: 'Day After', value: dayAfterString },
                  ].map(quick => {
                    const isDateActive = preferredDate === quick.value;
                    return (
                      <button
                        key={quick.label}
                        type="button"
                        onClick={() => setPreferredDate(quick.value)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                          isDateActive
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-[#F4F8F7] text-[#0F172A] border-[#E2E8F0] hover:border-[#14B8A6]'
                        }`}
                      >
                        {quick.label}
                      </button>
                    );
                  })}
                </div>

                <div className="sm:col-span-5">
                  <input
                    type="date"
                    required
                    min={todayString}
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    aria-label={t.preferredDateLabel}
                    className="w-full px-3.5 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-mono tabular-nums text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                  />
                </div>
              </div>

              {/* 4 Time Window Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {timeSlots.map(slot => {
                  const active = preferredSlot === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setPreferredSlot(slot.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                        active
                          ? 'bg-[#F4F8F7] border-[#0F766E] ring-1 ring-[#0F766E]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#14B8A6]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          active
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-[#F4F8F7] text-[#0F766E]'
                        }`}
                      >
                        {slot.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs sm:text-sm font-bold ${
                              active ? 'text-[#0F766E]' : 'text-[#0F172A]'
                            }`}
                          >
                            {slot.label}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums font-semibold text-[#0F766E]">
                            {slot.sub}
                          </span>
                        </div>
                        <span className="block text-[11px] text-[#475569] mt-0.5">
                          {slot.detail}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP 03: Patient Contact Details & Quick Symptom Chips */}
            <div className="space-y-4 pt-6 border-t border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#0F766E] text-white font-mono text-xs font-bold flex items-center justify-center">
                  03
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  Patient Contact Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.patientNameLabel} *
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
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    {t.contactNumberLabel} *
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

              {/* One-Tap Quick Symptom / Reason Chips */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    {t.notesLabel} <span className="font-normal text-[#475569]">(Tap to add or type below)</span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SYMPTOMS.map(symptom => {
                    const isAdded = notes.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => handleSymptomToggle(symptom)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          isAdded
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-[#F4F8F7] text-[#475569] border-[#E2E8F0] hover:border-[#14B8A6] hover:text-[#0F172A]'
                        }`}
                      >
                        {isAdded ? `✓ ${symptom}` : `+ ${symptom}`}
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
                  className="w-full p-3 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer p-3.5 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]">
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={e => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#0F766E] focus:ring-[#0F766E]"
                />
                <span className="text-xs text-[#475569] leading-relaxed">
                  {t.consentCheckboxText}
                </span>
              </label>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: Live Appointment Summary & Clinic Concierge Ticket */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="dental-card overflow-hidden bg-white">
              {/* Patterned Teal Ticket Header */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white p-5 sm:p-6">
                <svg
                  className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="summary-dots" width="18" height="18" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1.2" fill="#FFFFFF" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#summary-dots)" />
                </svg>

                <div className="relative space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#FEF3C7] block">
                    Live Booking Summary
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Apple Multi-Speciality Dental
                  </h3>
                  <p className="text-xs text-teal-100 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#FEF3C7] shrink-0" />
                    <span>Sector 5, MVP Colony, Visakhapatnam</span>
                  </p>
                </div>
              </div>

              {/* Dynamic Selection Breakdown */}
              <div className="p-5 sm:p-6 space-y-5">
                <div className="space-y-3.5 text-xs">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                    <div>
                      <span className="text-[#475569] block">Selected Care</span>
                      <span className="font-bold text-[#0F172A] text-sm mt-0.5 block">
                        {selectedServiceItem.label}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#0F766E]">
                        Est. Duration: {selectedServiceItem.duration}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] font-mono tabular-nums font-bold text-[11px] shrink-0">
                      ₹300 Consult
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                    <div>
                      <span className="text-[#475569] block">Specialist Preference</span>
                      <span className="font-bold text-[#0F172A] mt-0.5 block">
                        {selectedDoctorObj
                          ? selectedDoctorObj.name.split(' (')[0]
                          : 'Any Available Specialist'}
                      </span>
                      <span className="text-[11px] text-[#475569]">
                        {selectedDoctorObj
                          ? selectedDoctorObj.speciality.split(',')[0]
                          : 'Assigned by Chief Dental Surgeon'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                    <div>
                      <span className="text-[#475569] block">Preferred Schedule</span>
                      <span className="font-mono tabular-nums font-bold text-[#0F172A] mt-0.5 block">
                        {formatReadableDate(preferredDate)}
                      </span>
                      <span className="text-[11px] font-semibold text-[#0F766E] block mt-0.5">
                        {selectedSlotObj.label} ({selectedSlotObj.sub})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#475569]">Patient</span>
                    <span className="font-bold text-[#0F172A] truncate max-w-[180px]">
                      {patientName.trim() || 'Enter name in Step 03'}
                    </span>
                  </div>
                </div>

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-bold text-white bg-[#0F766E] hover:bg-[#14B8A6] disabled:opacity-50 transition-all shadow-[0_8px_20px_-4px_rgba(15,118,110,0.35)] cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.submittingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>{t.submitRequestBtn}</span>
                    </>
                  )}
                </button>

                {/* What Happens Next 3-Step Mini Timeline */}
                <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] block">
                    How Confirmation Works
                  </span>
                  <div className="space-y-2 text-xs text-[#475569]">
                    <div className="flex items-start gap-2">
                      <span className="font-mono font-bold text-[#0F766E]">1.</span>
                      <span>Instant reference ID (<code className="font-mono text-[#0F172A]">APD-2026-XXXX</code>) saved to Cloud Firestore.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono font-bold text-[#0F766E]">2.</span>
                      <span>Front desk calls your mobile within 30 mins to confirm exact chair time.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono font-bold text-[#0F766E]">3.</span>
                      <span>Pay ₹300 consultation fee directly at the clinic after check-in.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between gap-2 text-xs text-[#475569]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F766E]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Zero Prepayment</span>
                  </span>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="font-mono tabular-nums font-semibold text-[#0F172A] hover:text-[#0F766E] transition-colors"
                  >
                    Help: {phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
