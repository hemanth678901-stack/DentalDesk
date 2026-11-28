import React, { useState, useEffect } from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { Service } from '../../types';
import { ArrowUpRight, X, Clock } from 'lucide-react';

interface ServicesProps {
  onSelectServiceForAppointment: (serviceCategory: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onSelectServiceForAppointment }) => {
  const { services, language, t } = useClinicData();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalService, setActiveModalService] = useState<Service | null>(null);

  const categories = [
    { id: 'all', label: language === 'te' ? 'అన్ని చికిత్సలు' : 'All' },
    { id: 'Restorative', label: language === 'te' ? 'ఇంప్లాంట్స్' : 'Implants' },
    { id: 'Endodontics', label: language === 'te' ? 'రూట్ కెనాల్' : 'Root Canal' },
    { id: 'Periodontics', label: language === 'te' ? 'లేజర్ గమ్ కేర్' : 'Laser Gum' },
    { id: 'Cosmetic', label: language === 'te' ? 'స్మైల్ డిజైన్' : 'Cosmetic' },
    { id: 'Orthodontics', label: language === 'te' ? 'అలైన్ర్స్' : 'Aligners' },
    { id: 'Pediatric', label: language === 'te' ? 'పిల్లల దంత వైద్యం' : 'Preventive' },
  ];

  useEffect(() => {
    if (!activeModalService) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalService(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalService]);

  const filteredServices =
    selectedCategory === 'all'
      ? services
      : services.filter(s => s.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  return (
    <section id="services" className="scroll-mt-24 py-16 sm:py-24 bg-[#F4F8F7] border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header & Segmented Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-semibold text-[#0F766E]">
              Treatment Catalog · Subject to Chairside Evaluation
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.servicesTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              {t.servicesSubtitle}
            </p>
          </div>

          {/* Clean Segmented Filter Controls */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_4px_12px_rgba(15,118,110,0.05)]">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Elevated White Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service, idx) => {
            const name = language === 'te' && service.nameTe ? service.nameTe : service.name;
            const shortDesc =
              language === 'te' && service.shortDescriptionTe
                ? service.shortDescriptionTe
                : service.shortDescription;

            return (
              <div
                key={service.id}
                className="dental-card p-6 flex flex-col justify-between space-y-6 hover:border-[#14B8A6] transition-all"
              >
                <div className="space-y-3">
                  {/* Quiet Metadata Line + Fee Tag */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono tabular-nums text-[#0F766E] font-bold">
                        0{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium">{service.category}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                      ₹300 Consult
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                    {name}
                  </h3>

                  <div className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#0F766E]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{service.durationEstimate}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {shortDesc}
                  </p>

                  <div className="pt-2 space-y-1 text-xs text-[#475569]">
                    {service.highlights.slice(0, 3).map((hl, i) => (
                      <div key={i}>· {hl}</div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModalService(service)}
                    className="text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap"
                  >
                    Read Overview
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectServiceForAppointment(service.category)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:text-[#14B8A6] transition-colors whitespace-nowrap"
                  >
                    <span>Book Treatment</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Clinical Detail Modal */}
      {activeModalService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto"
          onClick={e => {
            if (e.target === e.currentTarget) setActiveModalService(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={activeModalService.name}
        >
          <div className="dental-card max-w-lg w-full p-6 sm:p-8 relative my-8 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#0F766E]">
                  {activeModalService.category} · {activeModalService.durationEstimate}
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {language === 'te' && activeModalService.nameTe
                    ? activeModalService.nameTe
                    : activeModalService.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalService(null)}
                className="text-[#475569] hover:text-[#0F172A] p-1 rounded-lg hover:bg-[#F4F8F7]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
              <p>{activeModalService.detailedDescription}</p>

              <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0] space-y-2">
                <span className="font-semibold text-[#0F172A] text-xs block">
                  Clinical Highlights
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#475569]">
                  {activeModalService.highlights.map((h, idx) => (
                    <li key={idx}>· {h}</li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-[#475569]">
                {t.serviceProcedureNote}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModalService(null)}
                className="px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const cat = activeModalService.category;
                  setActiveModalService(null);
                  onSelectServiceForAppointment(cat);
                }}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] rounded-xl transition-colors"
              >
                Select for Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
