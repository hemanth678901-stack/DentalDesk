import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { CLINIC_PHONE } from '../../firebase/config';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const { clinic } = useClinicData();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const phone = clinic?.primaryPhone || CLINIC_PHONE;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Privacy Notice and Patient Data Handling"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 border border-[#E2E8F0] relative max-h-[90vh] overflow-y-auto space-y-5">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F8FAFC]"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pb-4 border-b border-[#E2E8F0] space-y-1">
          <h3 className="text-lg font-bold text-[#0F172A]">Privacy Notice & Patient Data Handling</h3>
          <p className="text-xs text-[#64748B]">Apple Multi Speciality Dental Clinic · MVP Colony</p>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-[#64748B] leading-relaxed">
          <p>
            At Apple Multi Speciality Dental Clinic, we safeguard the privacy of prospective patients contacting our clinic.
          </p>

          <h4 className="font-semibold text-[#0F172A] text-sm pt-1">1. Information We Collect Online</h4>
          <p>
            Our portal collects only the minimum operational data needed to coordinate an in-person dental consultation:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>Patient full name</li>
            <li>Mobile phone contact number</li>
            <li>Preferred consultation date and time slot</li>
            <li>Optional doctor or treatment category preference</li>
            <li>Voluntary notes regarding oral symptoms</li>
          </ul>

          <h4 className="font-semibold text-[#0F172A] text-sm pt-1">2. What We Do Not Collect</h4>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>No detailed medical histories or blood reports</li>
            <li>No photographic oral scans or radiographs via public forms</li>
            <li>No payment cards, bank account details, or financial credentials</li>
          </ul>

          <h4 className="font-semibold text-[#0F172A] text-sm pt-1">3. How Information Is Used</h4>
          <p>
            Submitted contact details are reviewed exclusively by authorized clinic front-desk staff and attending dentists to verify chair availability and telephone you with slot confirmation.
          </p>

          <h4 className="font-semibold text-[#0F172A] text-sm pt-1">4. Requesting Data Deletion</h4>
          <p>
            You may request deletion or correction of your submitted appointment record at any time by calling our reception desk at {phone}.
          </p>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
