import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, AlertCircle, Loader2 } from 'lucide-react';

interface StaffLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const StaffLoginModal: React.FC<StaffLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { loginWithCredentials, loginWithGoogle, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    try {
      const success = await loginWithGoogle();
      if (success) {
        onSuccess();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Google sign-in encountered an issue.');
    }
  };

  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid staff email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your staff password.');
      return;
    }
    try {
      const success = await loginWithCredentials(email.trim(), password);
      if (success) {
        setPassword('');
        onSuccess();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to sign in with email and password.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-xs overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Clinic Staff Sign In"
    >
      <div className="dental-card max-w-md w-full p-6 sm:p-8 relative my-8 space-y-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-[#475569] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F4F8F7]"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#0F766E] block">
            Clinic Portal Access
          </span>
          <h2 className="text-lg font-bold text-[#0F172A]">
            Staff & Coordinator Sign In
          </h2>
          <p className="text-xs text-[#475569]">
            Sign in with Firebase Authentication to manage appointments and sync changes to Cloud Firestore.
          </p>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Primary Action: Firebase Google Authentication */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F4F8F7] hover:border-[#0F766E]/40 text-[#0F172A] font-semibold text-xs sm:text-sm transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#0F766E]" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{isLoading ? 'Signing in with Firebase Auth...' : 'Continue with Google'}</span>
          </button>
          <p className="text-[11px] text-center text-[#475569]">
            Admin: <span className="font-mono text-[#0F172A]">hemanth678901@gmail.com</span>
          </p>
        </div>

        {/* Email & Password Firebase Auth Login */}
        <form onSubmit={handleEmailPasswordLogin} className="pt-4 border-t border-[#E2E8F0] space-y-3">
          <div className="text-xs font-semibold text-[#0F172A]">Sign in with Staff Email & Password</div>
          <div className="space-y-2.5">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="staff@appledental.in"
              className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E]"
            />

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 bg-[#F4F8F7] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#14B8A6] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Sign In with Email & Password</span>
          </button>
        </form>
      </div>
    </div>
  );
};
