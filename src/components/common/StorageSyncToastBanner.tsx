import React, { useEffect, useState } from 'react';
import {
  auth,
  subscribeStorageSyncNotices,
  StorageSyncNotice,
} from '../../firebase/config';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export const StorageSyncToastBanner: React.FC = () => {
  const [notice, setNotice] = useState<StorageSyncNotice | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = subscribeStorageSyncNotices(incoming => {
      setNotice(incoming);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setNotice(prev => (prev?.id === incoming.id ? null : prev));
      }, incoming.target === 'error' ? 10000 : 7500);
    });

    return () => {
      unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!notice) return null;

  const isError = notice.target === 'error';
  const authUserEmail = notice.authEmail || auth?.currentUser?.email || 'null (unauthenticated)';

  return (
    <div
      className="fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-md z-[70] pointer-events-auto animate-toast-slide-up"
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <div
        className={`dental-card p-4 flex items-start gap-3.5 shadow-[0_16px_36px_-6px_rgba(15,23,42,0.18)] ${
          isError
            ? 'border-rose-300 bg-white'
            : 'border-[#0F766E]/40 bg-white ring-1 ring-[#0F766E]/15'
        }`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border animate-success-badge ${
            isError
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-gradient-to-br from-[#0F766E] to-[#115E59] border-[#0F766E] text-[#FEF3C7]'
          }`}
        >
          {isError ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-bold text-[#0F172A]">{notice.title}</span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                isError
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/30'
              }`}
            >
              {isError ? 'Firestore Error' : 'Confirmed'}
            </span>
          </div>

          <p className="text-xs text-[#475569] mt-1 leading-relaxed break-words">
            {notice.errorMessage ? `${notice.detail} — ${notice.errorMessage}` : notice.detail}
          </p>

          <div className="mt-2 flex items-center gap-1.5 flex-wrap text-[10px] font-mono text-[#475569]">
            <span className="px-1.5 py-0.5 rounded bg-[#F4F8F7] border border-[#E2E8F0] text-[#0F172A]">
              path: {notice.path}
            </span>
            {notice.errorCode && (
              <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700">
                error.code: {notice.errorCode}
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded bg-[#F4F8F7] border border-[#E2E8F0] text-[#0F172A]">
              auth: {authUserEmail}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNotice(null)}
          className="text-[#475569] hover:text-[#0F172A] p-1 rounded-lg hover:bg-[#F4F8F7] transition-colors shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
