import React, { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { auth, db, logFirestoreError } from '../../firebase/config';
import { AppointmentRequest, AppointmentStatus, OperationType } from '../../types';
import {
  deleteAppointmentRequestRecord,
  normalizeAppointmentDoc,
} from '../../firebase/db';
import { AppointmentDetailModal } from './AppointmentDetailModal';
import { ClinicConfigManager } from './ClinicConfigManager';
import { AnalyticsOverview } from './AnalyticsOverview';
import {
  Search,
  Phone,
  MessageCircle,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Lock,
  Calendar,
  Clock,
  CheckCircle2,
} from 'lucide-react';

interface StaffDashboardProps {
  onBackToPublicSite: () => void;
  onOpenStaffModal: () => void;
}

type DashboardTab = 'requests' | 'settings';

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  onBackToPublicSite,
  onOpenStaffModal,
}) => {
  const { currentUser, isAuthInitialized, isFirebaseAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>('requests');
  const [requests, setRequests] = useState<AppointmentRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Selected request for slide-over drawer
  const [selectedRequest, setSelectedRequest] = useState<AppointmentRequest | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const hasFirebaseUser = Boolean(isAuthInitialized && isFirebaseAuthenticated && auth?.currentUser);

  const loadRequests = useCallback(async () => {
    if (!currentUser || !isAuthInitialized) return;
    if (!auth?.currentUser) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setDashboardError(null);
    try {
      const snap = await getDocs(collection(db, 'appointmentRequests'));
      const remoteDocs = snap.docs
        .map(d => normalizeAppointmentDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setRequests(remoteDocs);
    } catch (err) {
      const { code, message } = logFirestoreError(
        err,
        OperationType.LIST,
        'appointmentRequests'
      );
      setDashboardError(`[${code}] ${message} (path: appointmentRequests)`);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, isAuthInitialized]);

  // Real-time Firestore listener strictly via onSnapshot(collection(db, "appointmentRequests"), ...)
  useEffect(() => {
    if (!isAuthInitialized || !currentUser) return;
    if (!auth?.currentUser) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setDashboardError(null);

    const unsubscribe = onSnapshot(
      collection(db, 'appointmentRequests'),
      snapshot => {
        const remoteDocs = snapshot.docs
          .map(d => normalizeAppointmentDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRequests(remoteDocs);
        setIsLoading(false);
      },
      err => {
        const { code, message } = logFirestoreError(
          err,
          OperationType.LIST,
          'appointmentRequests'
        );
        setDashboardError(`[${code}] ${message} (path: appointmentRequests)`);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [currentUser, isAuthInitialized, isFirebaseAuthenticated]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] bg-[#F4F8F7] flex items-center justify-center p-4">
        <div className="dental-card p-8 max-w-md w-full text-center space-y-4">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F8F7] border border-[#E2E8F0] text-[#0F766E] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A]">Staff Access Required</h2>
          <p className="text-xs text-[#475569] leading-relaxed">
            Please sign in with an authorized clinic account to review and manage appointments in Cloud Firestore.
          </p>
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenStaffModal}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] transition-colors"
            >
              Sign in with Firebase Auth
            </button>
            <button
              type="button"
              onClick={onBackToPublicSite}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0F172A] bg-[#F4F8F7] border border-[#E2E8F0] transition-colors"
            >
              Return to Patient Booking
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter requests
  const filteredRequests = requests.filter(r => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (r.id || '').toLowerCase().includes(query) ||
      (r.patientName || '').toLowerCase().includes(query) ||
      (r.contactNumber || '').includes(query) ||
      (r.treatmentCategory && r.treatmentCategory.toLowerCase().includes(query));

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesDate = !dateFilter || r.preferredDate === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.ceil(filteredRequests.length / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRequests = filteredRequests.slice((safePage - 1) * pageSize, safePage * pageSize);

  // 3 Clean Metric Summary Counts
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const confirmedCount = requests.filter(r => r.status === 'confirmed').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

  const handleStatusUpdated = (updated: AppointmentRequest) => {
    setRequests(prev => prev.map(r => (r.id === updated.id ? updated : r)));
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!auth?.currentUser) {
      setDashboardError('Sign in with Firebase Auth first');
      return;
    }
    setDashboardError(null);
    try {
      await deleteAppointmentRequestRecord(requestId, currentUser);
      setRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Failed to delete request');
    }
  };

  const getStatusBadge = (s: AppointmentStatus) => {
    switch (s) {
      case 'pending':
        return 'bg-[#FEF3C7] text-[#B45309] border-[#F59E0B]/30';
      case 'confirmed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'completed':
        return 'bg-teal-50 text-[#0F766E] border-teal-200';
      case 'cancelled':
      case 'rejected':
        return 'bg-rose-50 text-rose-800 border-rose-200';
    }
  };

  const statusTabs: { id: string; label: string; count?: number }[] = [
    { id: 'all', label: 'All', count: totalCount },
    { id: 'pending', label: 'Pending', count: pendingCount },
    { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
    { id: 'completed', label: 'Completed', count: completedCount },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F8F7] text-[#0F172A] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Clean Dashboard Header + Secondary Tab Switch ("Appointments" | "Settings") */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0F766E] block">
              Staff & Coordinator Portal
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              Coordinator Workspace
            </h1>
            <p className="text-xs text-[#475569]">
              Review live Cloud Firestore appointment requests, confirm chair availability, and manage clinic settings.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'requests'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Appointments
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'settings'
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Settings & Audit
              </button>
            </div>
          </div>
        </div>

        {/* Auth Initialization / Unauthenticated Warning Banner */}
        {!isAuthInitialized ? (
          <div className="dental-card p-4 text-xs text-[#475569] flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-[#0F766E]" />
            <span>Initializing Firebase Authentication session...</span>
          </div>
        ) : (
          !hasFirebaseUser && (
            <div className="p-4 rounded-2xl bg-[#FEF3C7]/85 border border-[#F59E0B]/30 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#B45309] shrink-0" />
                <div>
                  <span className="font-semibold">Sign in with Firebase Auth first</span>
                  <span className="text-amber-900 ml-1">
                    — Firestore session is unauthenticated (<code className="font-mono">auth.currentUser === null</code>). Reading and managing appointment records requires Firebase Authentication.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenStaffModal}
                className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#14B8A6] transition-colors self-start sm:self-auto shrink-0"
              >
                Sign in with Firebase Auth
              </button>
            </div>
          )
        )}

        {dashboardError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{dashboardError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDashboardError(null)}
              className="text-rose-700 hover:text-rose-900 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'requests' ? (
          <div className="space-y-6">
            {/* 3 Clean Metric Cards at the top with soft tinted icon badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              <div className="dental-card p-5 sm:p-6 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#475569] block">
                    Total Bookings
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] mt-2">
                    {totalCount}
                  </div>
                  <span className="text-[11px] text-[#475569] mt-1 block">
                    Cloud Firestore appointment records
                  </span>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-[#F4F8F7] border border-[#0F766E]/15 text-[#0F766E] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>

              <div className="dental-card p-5 sm:p-6 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#475569] block">
                    Pending Review
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#B45309] mt-2">
                    {pendingCount}
                  </div>
                  <span className="text-[11px] text-[#475569] mt-1 block">
                    Awaiting phone confirmation
                  </span>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/30 text-[#B45309] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="dental-card p-5 sm:p-6 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#475569] block">
                    Confirmed
                  </span>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F766E] mt-2">
                    {confirmedCount}
                  </div>
                  <span className="text-[11px] text-[#475569] mt-1 block">
                    Verified chairside slot assigned
                  </span>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Clean, Spacious Appointment Table with Search & Status Filter Tabs */}
            <div className="dental-card overflow-hidden">
              {/* Filter Bar */}
              <div className="p-4 sm:p-5 border-b border-[#E2E8F0] space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Status Filter Tabs (All, Pending, Confirmed, Completed, Cancelled) */}
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]"
                    role="tablist"
                    aria-label="Filter appointments by status"
                  >
                    {statusTabs.map(tab => {
                      const isActive = statusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => {
                            setStatusFilter(tab.id);
                            setCurrentPage(1);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-[#0F766E] text-white shadow-xs'
                              : 'text-[#475569] hover:text-[#0F172A]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {typeof tab.count === 'number' && (
                            <span
                              className={`font-mono tabular-nums text-[11px] ${
                                isActive ? 'text-teal-100' : 'text-[#475569]'
                              }`}
                            >
                              ({tab.count})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Search + Date + Refresh */}
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 sm:justify-end min-w-[260px]">
                    <div className="relative flex-1 sm:max-w-xs min-w-[200px]">
                      <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="Search patient name, phone, or ID..."
                        className="w-full pl-9 pr-3 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#0F766E] transition-colors"
                      />
                    </div>

                    <input
                      type="date"
                      value={dateFilter}
                      onChange={e => {
                        setDateFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="px-3 py-2 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs font-mono tabular-nums text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E]"
                    />

                    {(searchQuery || statusFilter !== 'all' || dateFilter) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                          setDateFilter('');
                          setCurrentPage(1);
                        }}
                        className="text-xs text-[#0F766E] hover:text-[#14B8A6] font-semibold px-2"
                      >
                        Reset
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={loadRequests}
                      className="p-2 rounded-xl border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F8F7] transition-colors"
                      title="Refresh Requests from Cloud Firestore"
                      aria-label="Refresh Requests from Cloud Firestore"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#0F766E]' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Scannable Appointments Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8F7] border-b border-[#E2E8F0] text-[#475569] font-semibold">
                    <tr>
                      <th className="py-3.5 px-5">Reference</th>
                      <th className="py-3.5 px-5">Patient</th>
                      <th className="py-3.5 px-5">Preferred Schedule</th>
                      <th className="py-3.5 px-5">Service & Specialist</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {paginatedRequests.length > 0 ? (
                      paginatedRequests.map(req => {
                        const cleanPhone = (req.contactNumber || '').replace(/[^0-9]/g, '');

                        return (
                          <tr key={req.id} className="hover:bg-[#F4F8F7]/60 transition-colors">
                            <td className="py-4 px-5 font-mono tabular-nums font-bold text-[#0F766E] whitespace-nowrap">
                              {req.id}
                            </td>

                            <td className="py-4 px-5">
                              <div className="font-semibold text-[#0F172A] text-xs sm:text-sm">
                                {req.patientName}
                              </div>
                              <div className="font-mono tabular-nums text-[#475569] text-xs mt-0.5">
                                {req.contactNumber}
                              </div>
                            </td>

                            <td className="py-4 px-5 whitespace-nowrap">
                              <div className="font-mono tabular-nums font-medium text-[#0F172A]">
                                {req.preferredDate}
                              </div>
                              <div className="text-[#475569] text-[11px] capitalize">
                                {req.preferredSlot}
                                {req.confirmedTimeSlot ? ` · ${req.confirmedTimeSlot}` : ''}
                              </div>
                            </td>

                            <td className="py-4 px-5">
                              <div className="font-medium text-[#0F172A]">
                                {req.treatmentCategory || 'General Consultation'}
                              </div>
                              {req.assignedDoctorName && (
                                <div className="text-[#475569] text-[11px] mt-0.5">
                                  {req.assignedDoctorName.split(' (')[0]}
                                </div>
                              )}
                            </td>

                            <td className="py-4 px-5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${getStatusBadge(
                                  req.status
                                )}`}
                              >
                                {req.status}
                              </span>
                            </td>

                            <td className="py-4 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <a
                                  href={`tel:${cleanPhone}`}
                                  className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F8F7] transition-colors"
                                  title="Call Patient"
                                  aria-label={`Call ${req.patientName}`}
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>

                                <a
                                  href={`https://wa.me/${cleanPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F766E] hover:bg-[#F4F8F7] transition-colors"
                                  title="WhatsApp Patient"
                                  aria-label={`WhatsApp ${req.patientName}`}
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>

                                <button
                                  type="button"
                                  disabled={!hasFirebaseUser}
                                  onClick={() => {
                                    if (!auth?.currentUser) {
                                      setDashboardError('Sign in with Firebase Auth first');
                                      return;
                                    }
                                    setSelectedRequest(req);
                                  }}
                                  title={!hasFirebaseUser ? 'Sign in with Firebase Auth first' : 'Manage appointment'}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#14B8A6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-1"
                                >
                                  {hasFirebaseUser ? 'Manage' : 'Sign in with Firebase Auth first'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#475569]">
                          {isLoading
                            ? 'Loading appointment requests from Cloud Firestore...'
                            : 'No appointment requests found in Cloud Firestore.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-5 py-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#475569]">
                  <div className="font-mono tabular-nums">
                    {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredRequests.length)} of{' '}
                    {filteredRequests.length}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => setCurrentPage(Math.max(safePage - 1, 1))}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F4F8F7]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 font-mono tabular-nums font-medium text-[#0F172A]">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() => setCurrentPage(Math.min(safePage + 1, totalPages))}
                      className="p-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F4F8F7]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Secondary "Settings & Audit" Tab: Clinic Profile, Doctors, and Diagnostics */
          <div className="space-y-8">
            <ClinicConfigManager
              staffProfile={currentUser}
              onOpenStaffModal={onOpenStaffModal}
            />
            <AnalyticsOverview requests={requests} />
          </div>
        )}
      </div>

      {/* Slide-Over Drawer for Managing Appointment */}
      {selectedRequest && (
        <AppointmentDetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          staffProfile={currentUser}
          onStatusUpdated={handleStatusUpdated}
          onDeleteRequest={handleDeleteRequest}
          onOpenStaffModal={onOpenStaffModal}
        />
      )}
    </div>
  );
};
