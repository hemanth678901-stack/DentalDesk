import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { CLINIC_PHONE, CLINIC_WHATSAPP } from '../../firebase/config';
import {
  Phone,
  MessageCircle,
  Clock,
  ShieldCheck,
  Sparkles,
  Award,
  MapPin,
  CalendarPlus,
  CheckCircle2,
  ArrowRight,
  FileText,
  UserCheck,
} from 'lucide-react';

interface HeroProps {
  onRequestAppointment: (doctorId?: string, category?: string) => void;
  onOpenPrivacyModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onRequestAppointment,
  onOpenPrivacyModal,
}) => {
  const { clinic, doctors, services, language, t } = useClinicData();

  const phone = clinic?.primaryPhone || CLINIC_PHONE;
  const whatsapp = clinic?.whatsappNumber || CLINIC_WHATSAPP;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWhatsApp = whatsapp.replace(/[^0-9]/g, '');
  const approvedDoctors = doctors.filter(d => d.isApproved);

  const quickTreatments = [
    { category: 'General', label: 'General Checkup · ₹300' },
    { category: 'Endodontics', label: 'Root Canal (RCT)' },
    { category: 'Restorative', label: 'Dental Implants' },
    { category: 'Cosmetic', label: 'Smile Design & Scaling' },
  ];

  return (
    <section className="relative bg-[#F4F8F7] border-b border-[#E2E8F0] pb-16 sm:pb-20">
      {/* Welcoming Patterned Teal-to-Emerald Gradient Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0F766E] via-[#0D6B63] to-[#115E59] text-white pt-10 pb-20 sm:pt-14 sm:pb-24">
        {/* Subtle 4% Opacity Geometric Dot-Matrix + Soft Organic Wave SVG Pattern */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.04] pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="hero-dot-matrix" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.5" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dot-matrix)" />
          <path
            d="M0 160 C 320 90, 640 230, 960 140 C 1200 80, 1360 170, 1600 120 L 1600 400 L 0 400 Z"
            fill="#FFFFFF"
          />
        </svg>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 7 Columns: Headline, Trust Pills, and Primary "Request an Appointment" Trigger */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs text-xs text-teal-50">
                <span className="inline-flex items-center gap-1.5 text-[#FEF3C7] font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Sector 5, MVP Colony, Visakhapatnam</span>
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-white/95">
                  <Clock className="w-3.5 h-3.5 text-[#FEF3C7]" />
                  <span>10:00 AM – 1:30 PM & 5:00 PM – 9:00 PM</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-white tracking-tight leading-[1.15] text-balance">
                {t.heroHeadline}
              </h1>

              <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed max-w-xl">
                {t.heroSubheadline}
              </p>

              {/* 3 Crisp Trust Pills */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-[#FEF3C7]" />
                  <span>Instant Slot Hold</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold shadow-xs">
                  <span>Transparent Fees · ₹300 Consult</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-white">
                  <Award className="w-3.5 h-3.5 text-[#FEF3C7]" />
                  <span>Specialist Care</span>
                </span>
              </div>

              {/* Primary "Request an Appointment" Button + Direct Call/WhatsApp */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onRequestAppointment()}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#0F172A] text-sm font-bold shadow-[0_10px_25px_-5px_rgba(0,0,0,0.25)] transition-all cursor-pointer group"
                >
                  <CalendarPlus className="w-4 h-4 text-[#0F766E]" />
                  <span>Request an Appointment</span>
                  <ArrowRight className="w-4 h-4 text-[#0F766E] group-hover:translate-x-0.5 transition-transform" />
                </button>

                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#FEF3C7]" />
                  <span className="font-mono tabular-nums">{phone}</span>
                </a>

                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    'Hello Apple Dental Clinic, I would like to request an appointment.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#FEF3C7]" />
                  <span>{t.chatWhatsAppBtn}</span>
                </a>
              </div>
            </div>

            {/* Right 5 Columns: Elevated "Request an Appointment" Concierge Card */}
            <div className="lg:col-span-5">
              <div className="dental-card p-6 sm:p-7 bg-white text-[#0F172A] space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#0F766E] block">
                      Online Patient Desk
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-0.5">
                      Book Your Dental Visit
                    </h2>
                    <p className="text-xs text-[#475569] mt-0.5">
                      Fill in your details, review clinic terms, and get an instant booking reference ID.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] font-mono tabular-nums text-xs font-bold shrink-0">
                    ₹300 Fee
                  </span>
                </div>

                {/* Quick Treatment Launch Pills */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#475569] block">
                    Quick-Select Treatment & Open Form:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {quickTreatments.map(item => (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => onRequestAppointment(undefined, item.category)}
                        className="p-2.5 rounded-xl bg-[#F4F8F7] hover:bg-teal-50/80 border border-[#E2E8F0] hover:border-[#0F766E] text-left text-xs font-semibold text-[#0F172A] flex items-center justify-between gap-1.5 transition-all cursor-pointer group"
                      >
                        <span className="truncate">{item.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#0F766E] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specialist Doctors Available */}
                <div className="p-3.5 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A] inline-flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Specialists Available ({approvedDoctors.length})</span>
                    </span>
                    <span className="text-[11px] font-mono text-[#0F766E] font-semibold">
                      {services.length}+ Treatments
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {approvedDoctors.map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onRequestAppointment(d.id, undefined)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0F766E] text-[11px] font-medium text-[#0F172A] transition-colors cursor-pointer"
                      >
                        {d.name.split(' (')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* What's Included in the Form */}
                <div className="space-y-1.5 text-xs text-[#475569]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                    <span>Choose preferred date, morning/evening session & doctor</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                    <span>Review & accept clinic appointment Terms & Conditions</span>
                  </div>
                </div>

                {/* Primary CTA Button to Open the Appointment Form Modal */}
                <button
                  type="button"
                  onClick={() => onRequestAppointment()}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#0F766E] hover:bg-[#14B8A6] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-4px_rgba(15,118,110,0.35)] transition-all cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4 text-[#FEF3C7]" />
                  <span>{language === 'te' ? 'అపాయింట్‌మెంట్ ఫారమ్ తెరవండి' : 'Open Appointment Request Form'}</span>
                </button>

                {onOpenPrivacyModal && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={onOpenPrivacyModal}
                      className="text-[11px] text-[#475569] hover:text-[#0F766E] underline transition-colors"
                    >
                      View Patient Privacy & Clinic Terms
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step How It Works Strip Below Hero */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-10 relative z-10">
        <div className="dental-card p-5 sm:p-6 bg-white grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
          <div className="flex items-start gap-3.5 pt-2 md:pt-0">
            <span className="w-8 h-8 rounded-xl bg-[#F4F8F7] border border-[#0F766E]/20 text-[#0F766E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
              01
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                Click "Request an Appointment"
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Select your treatment, specialist doctor, preferred date, and session window in the booking form.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 md:pt-0 md:pl-5">
            <span className="w-8 h-8 rounded-xl bg-[#F4F8F7] border border-[#0F766E]/20 text-[#0F766E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
              02
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                Accept Terms & Submit to Cloud
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Review the consultation terms, check the consent box, and receive your <code className="font-mono text-[#0F766E]">APD-2026-XXXX</code> reference ID.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 md:pt-0 md:pl-5">
            <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/30 text-[#92400E] font-mono text-xs font-bold flex items-center justify-center shrink-0">
              03
            </span>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                Reception Confirmation Call
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Our MVP Colony front desk calls your mobile number to confirm your exact chairside time slot.
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Clinical Reassurance Footnote */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#475569] text-center pt-5">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E]">
            <ShieldCheck className="w-4 h-4" />
            <span>Class-B Autoclave Sterilization</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>Low-Radiation Digital RVG X-Ray</span>
          <span aria-hidden="true">·</span>
          <span>No Online Prepayment Required — Pay ₹300 at Reception</span>
        </div>
      </div>
    </section>
  );
};
