/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClinicDataProvider } from './context/ClinicDataContext';
import { Header } from './components/public/Header';
import { Hero } from './components/public/Hero';
import { Doctors } from './components/public/Doctors';
import { Services } from './components/public/Services';
import { About } from './components/public/About';
import { Faq } from './components/public/Faq';
import { ContactSection } from './components/public/ContactSection';
import { Footer } from './components/public/Footer';
import { AppointmentModal } from './components/public/AppointmentModal';
import { StaffLoginModal } from './components/dashboard/StaffLoginModal';
import { PrivacyPolicyModal } from './components/public/PrivacyPolicyModal';
import { StaffDashboard } from './components/dashboard/StaffDashboard';
import { StorageSyncToastBanner } from './components/common/StorageSyncToastBanner';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('DentalDesk UI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F8F7] flex items-center justify-center p-4">
          <div className="dental-card max-w-md w-full p-6 sm:p-8 text-center space-y-4">
            <h1 className="text-lg font-bold text-[#0F172A]">Something went wrong</h1>
            <p className="text-xs text-[#475569]">{this.state.message}</p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F766E] text-white hover:bg-[#14B8A6] transition-colors"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { isStaff } = useAuth();
  const [viewMode, setViewMode] = useState<'public' | 'dashboard'>('public');

  // Modal triggers
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  // Preselections for the Appointment Request Form Modal
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | undefined>();
  const [preselectedCategory, setPreselectedCategory] = useState<string | undefined>();

  useEffect(() => {
    if (viewMode === 'dashboard' && !isStaff) {
      setViewMode('public');
    }
  }, [viewMode, isStaff]);

  const openAppointmentForm = (doctorId?: string, category?: string) => {
    setPreselectedDoctorId(doctorId);
    setPreselectedCategory(category);
    setIsAppointmentModalOpen(true);
  };

  const handleDoctorSelected = (doctorId: string) => {
    openAppointmentForm(doctorId, undefined);
  };

  const handleServiceSelected = (category: string) => {
    openAppointmentForm(undefined, category);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F7] text-[#0F172A]">
      {/* Persistent Top Bar featuring Clinic Name, Switcher, Request Appointment button, and User Pill */}
      <Header
        viewMode={viewMode}
        onViewModeChange={mode => setViewMode(mode)}
        onRequestAppointment={() => openAppointmentForm()}
        onOpenStaffModal={() => setIsStaffModalOpen(true)}
        onNavigateToDashboard={() => setViewMode('dashboard')}
      />

      {viewMode === 'dashboard' && isStaff ? (
        <main className="flex-1">
          <StaffDashboard
            onBackToPublicSite={() => setViewMode('public')}
            onOpenStaffModal={() => setIsStaffModalOpen(true)}
          />
        </main>
      ) : (
        <>
          <main className="flex-1">
            <Hero
              onRequestAppointment={(doctorId, category) => openAppointmentForm(doctorId, category)}
              onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
            />
            <Services onSelectServiceForAppointment={handleServiceSelected} />
            <Doctors onSelectDoctorForAppointment={handleDoctorSelected} />
            <About />
            <Faq />
            <ContactSection />
          </main>

          <Footer
            onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
            onOpenStaffModal={() => setIsStaffModalOpen(true)}
            onNavigateToDashboard={() => setViewMode('dashboard')}
            onRequestAppointment={() => openAppointmentForm()}
          />
        </>
      )}

      {/* Full Appointment Request Form Modal with Terms & Conditions */}
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        preselectedDoctorId={preselectedDoctorId}
        preselectedCategory={preselectedCategory}
        onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
      />

      {/* Staff Authentication Modal */}
      <StaffLoginModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        onSuccess={() => {
          setIsStaffModalOpen(false);
          setViewMode('dashboard');
        }}
      />

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      {/* Visible Storage Sync Toast Banner (Cloud Firestore) */}
      <StorageSyncToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <ClinicDataProvider>
          <AppContent />
        </ClinicDataProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
