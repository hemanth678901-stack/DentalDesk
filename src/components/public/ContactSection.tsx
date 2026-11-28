import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { CLINIC_PHONE, CLINIC_WHATSAPP } from '../../firebase/config';
import { Phone, MessageCircle, ExternalLink } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { clinic, t } = useClinicData();

  const phone = clinic?.primaryPhone || CLINIC_PHONE;
  const whatsapp = clinic?.whatsappNumber || CLINIC_WHATSAPP;
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const cleanWhatsApp = whatsapp.replace(/[^0-9]/g, '');
  const mapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Apple+Multi+Speciality+Dental+Clinic+MVP+Colony+Visakhapatnam';

  return (
    <section id="contact" className="scroll-mt-24 py-16 sm:py-24 bg-[#F4F8F7] border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 max-w-xl">
          <div className="text-xs font-semibold text-[#0F766E]">
            Location & Hours · Visakhapatnam
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            {t.contactTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            {t.contactSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Clean Contact & Schedule Card */}
          <div className="lg:col-span-5 dental-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0F172A] block">
                  {t.addressLabel}
                </span>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {clinic?.clinicName || 'Apple Multi Speciality Dental Clinic'}
                  <br />
                  {clinic?.address || 'Shop No. 4 & 5, Near Shivaji Park Junction, MVP Double Road'}
                  <br />
                  {clinic?.locality || 'MVP Colony, Sector 3'}, {clinic?.city || 'Visakhapatnam'} ·{' '}
                  <span className="font-mono tabular-nums">{clinic?.pincode || '530017'}</span>
                </p>
              </div>

              <div className="pt-5 border-t border-[#E2E8F0] space-y-2">
                <span className="text-xs font-bold text-[#0F172A] block">
                  {t.timingsLabel}
                </span>
                <div className="text-xs text-[#475569] space-y-1.5">
                  <div className="flex justify-between">
                    <span>Mon – Sat (Morning)</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      10:00 AM – 1:30 PM
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Mon – Sat (Evening)</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      5:00 PM – 9:00 PM
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      10:00 AM – 1:00 PM
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E2E8F0] space-y-1.5">
                <span className="text-xs font-bold text-[#0F172A] block">
                  {t.emergencyLabel}
                </span>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {clinic?.emergencyNote ||
                    'Severe toothache or dental trauma? Call our reception line directly for priority morning triage.'}
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E2E8F0] flex flex-col sm:flex-row gap-2.5">
              <a
                href={`tel:${cleanPhone}`}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#14B8A6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                <span className="font-mono tabular-nums">{phone}</span>
              </a>

              <a
                href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                  'Hello Apple Dental Clinic, I would like to inquire about appointments.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0F766E] text-[#0F172A] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Clean Map Card */}
          <div className="lg:col-span-7 dental-card overflow-hidden flex flex-col justify-between min-h-[380px]">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0F172A]">
                MVP Double Road, Near Shivaji Park Junction
              </span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#0F766E] hover:text-[#14B8A6] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Open Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="relative flex-1 w-full bg-[#F4F8F7] min-h-[320px]">
              <iframe
                title="Apple Multi Speciality Dental Clinic MVP Colony Map"
                src="https://maps.google.com/maps?q=MVP+Colony+Visakhapatnam+Andhra+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                className="absolute inset-0 border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
