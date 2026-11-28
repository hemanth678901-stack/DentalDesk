import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { useAuth } from '../../context/AuthContext';
import { CLINIC_PHONE } from '../../firebase/config';

interface FooterProps {
  onOpenPrivacyModal: () => void;
  onOpenStaffModal: () => void;
  onNavigateToDashboard: () => void;
  onRequestAppointment: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacyModal,
  onOpenStaffModal,
  onNavigateToDashboard,
  onRequestAppointment,
}) => {
  const { clinic, t } = useClinicData();
  const { isStaff } = useAuth();

  const phone = clinic?.primaryPhone || CLINIC_PHONE;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white border-t border-[#E2E8F0] py-12 text-xs text-[#475569]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-sm font-bold text-[#0F172A] block">
              Apple Multi Speciality Dental Clinic
            </span>
            <span>MVP Colony, Sector 3, Visakhapatnam · {phone}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#475569]">
            <button
              type="button"
              onClick={onRequestAppointment}
              className="hover:text-[#0F766E] transition-colors"
            >
              Book Visit
            </button>
            <button
              type="button"
              onClick={() => scrollTo('doctors')}
              className="hover:text-[#0F766E] transition-colors"
            >
              Doctors
            </button>
            <button
              type="button"
              onClick={() => scrollTo('services')}
              className="hover:text-[#0F766E] transition-colors"
            >
              Treatments
            </button>
            <button
              type="button"
              onClick={() => scrollTo('faq')}
              className="hover:text-[#0F766E] transition-colors"
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={onOpenPrivacyModal}
              className="hover:text-[#0F766E] transition-colors"
            >
              Privacy Notice
            </button>
            <button
              type="button"
              onClick={isStaff ? onNavigateToDashboard : onOpenStaffModal}
              className="text-[#0F766E] hover:text-[#14B8A6] font-bold transition-colors"
            >
              {isStaff ? 'Clinic Portal' : 'Staff Sign In'}
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-[#475569]">
          <p className="max-w-2xl leading-relaxed">
            {t.disclaimerFootnote}
          </p>
          <span className="whitespace-nowrap shrink-0">
            © {new Date().getFullYear()} Apple Dental Clinic
          </span>
        </div>
      </div>
    </footer>
  );
};
