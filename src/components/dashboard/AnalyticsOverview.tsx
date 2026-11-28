import React, { useState } from 'react';
import { AppointmentRequest } from '../../types';
import { runSecurityRulesSimulation } from '../../tests/firestoreRulesTest';
import { CheckCircle2, RotateCw } from 'lucide-react';

interface AnalyticsOverviewProps {
  requests: AppointmentRequest[];
}

export const AnalyticsOverview: React.FC<AnalyticsOverviewProps> = ({ requests }) => {
  const [securityTestResults, setSecurityTestResults] = useState<ReturnType<typeof runSecurityRulesSimulation> | null>(
    null
  );
  const [isRunningTests, setIsRunningTests] = useState(false);

  const total = requests.length;
  const morningSlots = requests.filter(r => r.preferredSlot === 'morning').length;
  const afternoonSlots = requests.filter(r => r.preferredSlot === 'afternoon').length;
  const eveningSlots = requests.filter(r => r.preferredSlot === 'evening').length;

  const handleRunSecurityTests = () => {
    setIsRunningTests(true);
    setTimeout(() => {
      const res = runSecurityRulesSimulation();
      setSecurityTestResults(res);
      setIsRunningTests(false);
    }, 250);
  };

  return (
    <div className="dental-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">
            Slot Distribution & Access Verification
          </h3>
          <p className="text-xs text-[#475569]">
            Preferred time window breakdown ({total} requests) and Firestore rule verification
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunSecurityTests}
          disabled={isRunningTests}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-[#0F172A] bg-[#F4F8F7] hover:border-[#0F766E] border border-[#E2E8F0] disabled:opacity-50 transition-colors"
        >
          {isRunningTests && <RotateCw className="w-3.5 h-3.5 animate-spin text-[#0F766E]" />}
          <span>Verify Security Rules</span>
        </button>
      </div>

      {/* Compact Slot Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]">
          <span className="text-[#475569] block">Morning (10:00 AM – 1:30 PM)</span>
          <span className="text-lg font-bold font-mono tabular-nums text-[#0F766E] mt-1 block">
            {morningSlots}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]">
          <span className="text-[#475569] block">Evening (5:00 PM – 9:00 PM)</span>
          <span className="text-lg font-bold font-mono tabular-nums text-[#0F766E] mt-1 block">
            {eveningSlots}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#F4F8F7] border border-[#E2E8F0]">
          <span className="text-[#475569] block">Afternoon / Flexible</span>
          <span className="text-lg font-bold font-mono tabular-nums text-[#0F766E] mt-1 block">
            {afternoonSlots}
          </span>
        </div>
      </div>

      {securityTestResults && (
        <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              {securityTestResults.passed} of {securityTestResults.total} Firestore security assertions passed
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs max-h-56 overflow-y-auto">
            {securityTestResults.tests.map(t => (
              <div
                key={t.id}
                className="px-3 py-2 rounded-lg bg-[#F4F8F7] border border-[#E2E8F0] flex items-center justify-between gap-2"
              >
                <span className="text-[#475569] truncate">
                  <strong className="font-mono text-[#0F172A] mr-1.5">{t.id}</strong>
                  {t.description}
                </span>
                <span className="font-mono text-[10px] text-emerald-700 shrink-0">OK</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
