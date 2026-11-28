import React from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { useAuth } from '../../context/AuthContext';
import { User, LogOut, Calendar, ShieldCheck, CalendarPlus } from 'lucide-react';

interface HeaderProps {
  viewMode: 'public' | 'dashboard';
  onViewModeChange: (mode: 'public' | 'dashboard') => void;
  onRequestAppointment?: () => void;
  onOpenStaffModal: () => void;
  onNavigateToDashboard: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  onViewModeChange,
  onRequestAppointment,
  onOpenStaffModal,
}) => {
  const { language, setLanguage } = useClinicData();
  const { isStaff, currentUser, logout } = useAuth();

  const handleDashboardToggle = () => {
    if (isStaff) {
      onViewModeChange('dashboard');
    } else {
      onOpenStaffModal();
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/85 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Custom Dental Studio Icon + Clinic Title */}
        <button
          type="button"
          onClick={() => {
            onViewModeChange('public');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(15,118,110,0.22)] group-hover:from-[#14B8A6] group-hover:to-[#0F766E] transition-all shrink-0">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 3C4.8 3 3 4.8 3 7c0 2.6 1.2 4.6 2 7 .7 2.1 1.1 5 2.5 6.5.8.8 1.9.5 2.3-.5.5-1.2.9-3 2.2-3s1.7 1.8 2.2 3c.4 1 1.5 1.3 2.3.5 1.4-1.5 1.8-4.4 2.5-6.5.8-2.4 2-4.4 2-7 0-2.2-1.8-4-4-4-1.8 0-3.2 1-5 1S8.8 3 7 3Z" />
            </svg>
          </span>
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            Apple Dental Clinic
          </span>
        </button>

        {/* Center: Smooth Pill Switcher (Book Visit | Clinic Portal) */}
        <div
          className="inline-flex items-center p-1 rounded-full bg-[#F4F8F7] border border-[#E2E8F0]"
          role="tablist"
          aria-label="Workspace View Switcher"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'public'}
            onClick={() => onViewModeChange('public')}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'public'
                ? 'bg-[#0F766E] text-white shadow-[0_2px_8px_rgba(15,118,110,0.25)]'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Patient View</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'dashboard'}
            onClick={handleDashboardToggle}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'dashboard'
                ? 'bg-[#0F766E] text-white shadow-[0_2px_8px_rgba(15,118,110,0.25)]'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Clinic Portal</span>
          </button>
        </div>

        {/* Right: Request Appointment Button, Language & Compact Auth Status Pill */}
        <div className="flex items-center gap-2 shrink-0">
          {onRequestAppointment && (
            <button
              type="button"
              onClick={onRequestAppointment}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0F766E] hover:bg-[#14B8A6] text-white text-xs font-bold shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#FEF3C7]" />
              <span>Request Appointment</span>
            </button>
          )}

          <div className="hidden lg:inline-flex items-center p-0.5 rounded-full bg-[#F4F8F7] border border-[#E2E8F0] text-xs">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-full font-semibold transition-colors whitespace-nowrap ${
                language === 'en'
                  ? 'bg-white text-[#0F766E] border border-[#E2E8F0]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-2.5 py-1 rounded-full font-semibold transition-colors whitespace-nowrap ${
                language === 'te'
                  ? 'bg-white text-[#0F766E] border border-[#E2E8F0]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
              aria-label="Switch to Telugu"
            >
              తెలుగు
            </button>
          </div>

          {isStaff && currentUser ? (
            <div className="inline-flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-full bg-[#F4F8F7] border border-[#E2E8F0] text-xs">
              <span className="w-6 h-6 rounded-full bg-[#0F766E] text-white font-semibold flex items-center justify-center text-[11px] shrink-0">
                {(currentUser.displayName || currentUser.email || 'S').charAt(0).toUpperCase()}
              </span>
              <span className="font-semibold text-[#0F172A] max-w-[100px] truncate hidden xl:inline">
                {currentUser.displayName}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onViewModeChange('public');
                }}
                className="p-1.5 rounded-full text-[#475569] hover:text-[#0F172A] hover:bg-white transition-colors"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenStaffModal}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0] hover:border-[#14B8A6] text-xs font-semibold text-[#0F172A] hover:text-[#0F766E] transition-all whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Staff</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
