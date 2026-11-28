import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';

export const About: React.FC = () => {
  const { t } = useClinicData();

  return (
    <section id="about" className="scroll-mt-24 py-16 sm:py-24 bg-[#F4F8F7] border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-semibold text-[#0F766E]">
            Practice Overview · MVP Colony, Sector 3
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight text-balance">
            {t.aboutTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {t.aboutSubtitle}
          </p>
        </div>

        {/* Single-Elevation Narrative & Clinical Standards Card */}
        <div className="dental-card p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-[#475569] leading-relaxed">
            <p>{t.aboutP1}</p>
            <p>{t.aboutP2}</p>
          </div>

          <div className="pt-8 border-t border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F766E]">100%</div>
              <div className="text-xs text-[#475569] mt-1">Class-B Autoclaved Pouches</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F766E]">14+ Yrs</div>
              <div className="text-xs text-[#475569] mt-1">Senior Clinical Experience</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#0F766E]">1-Visit</div>
              <div className="text-xs text-[#475569] mt-1">Rotary Endodontic Options</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#B45309]">₹300</div>
              <div className="text-xs text-[#475569] mt-1">Routine Consultation Fee</div>
            </div>
          </div>
        </div>

        {/* 3 Core Practice Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="dental-card p-6 space-y-2">
            <div className="text-xs font-mono tabular-nums text-[#0F766E] font-bold">01</div>
            <h3 className="text-base font-bold text-[#0F172A]">{t.hygienePillar}</h3>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.hygieneDesc}</p>
          </div>

          <div className="dental-card p-6 space-y-2">
            <div className="text-xs font-mono tabular-nums text-[#0F766E] font-bold">02</div>
            <h3 className="text-base font-bold text-[#0F172A]">{t.comfortPillar}</h3>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.comfortDesc}</p>
          </div>

          <div className="dental-card p-6 space-y-2">
            <div className="text-xs font-mono tabular-nums text-[#0F766E] font-bold">03</div>
            <h3 className="text-base font-bold text-[#0F172A]">{t.transparentPillar}</h3>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.transparentDesc}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
