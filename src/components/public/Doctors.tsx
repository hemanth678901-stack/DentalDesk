import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { ArrowUpRight, Star } from 'lucide-react';

interface DoctorsProps {
  onSelectDoctorForAppointment: (doctorId: string) => void;
}

export const Doctors: React.FC<DoctorsProps> = ({ onSelectDoctorForAppointment }) => {
  const { doctors, language, t } = useClinicData();
  const approvedDoctors = doctors.filter(d => d.isApproved);

  return (
    <section id="doctors" className="scroll-mt-24 py-16 sm:py-24 bg-[#F4F8F7] border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-semibold text-[#0F766E]">
              Clinical Team · State Dental Council Registered
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              {t.doctorsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              {t.doctorsSubtitle}
            </p>
          </div>
          <p className="text-xs text-[#475569] max-w-xs">
            {t.doctorPendingDisclaimer}
          </p>
        </div>

        {/* Elevated White Doctor Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {approvedDoctors.map(doctor => {
            const bioText = language === 'te' && doctor.bioTe ? doctor.bioTe : doctor.bio;

            return (
              <div
                key={doctor.id}
                className="dental-card p-6 flex flex-col justify-between space-y-6 hover:border-[#14B8A6] transition-all"
              >
                <div className="space-y-4">
                  {/* Top row: Avatar Initial + Warm Experience Highlight */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#115E59] flex items-center justify-center text-sm font-bold text-white shadow-xs">
                      {doctor.name.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-mono tabular-nums font-semibold">
                      <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                      <span>{doctor.experienceYears}+ yrs exp</span>
                    </div>
                  </div>

                  {/* Name & Qualifications */}
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                      {doctor.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#0F766E]">
                      {doctor.qualifications}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {doctor.speciality}
                    </p>
                  </div>

                  {/* Bio */}
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed pt-3 border-t border-[#E2E8F0]">
                    {bioText}
                  </p>

                  {/* Registration & Languages */}
                  <div className="text-[11px] text-[#475569] flex flex-wrap items-center gap-1.5">
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A]">
                      {doctor.regNumber.split(' ')[0]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{doctor.languages}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDoctorForAppointment(doctor.id)}
                  className="w-full inline-flex items-center justify-between py-2.5 px-4 rounded-xl text-xs font-semibold text-[#0F766E] bg-[#F4F8F7] hover:bg-[#0F766E] hover:text-white border border-[#E2E8F0] hover:border-[#0F766E] transition-colors group"
                >
                  <span>Book with Specialist</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#0F766E] group-hover:text-white transition-colors" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
