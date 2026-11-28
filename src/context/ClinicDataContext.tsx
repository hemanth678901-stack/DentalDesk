import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ClinicPublic, Doctor, Service, FAQ, Language } from '../types';
import {
  fetchClinicPublic,
  fetchDoctors,
  fetchServices,
  fetchFaqs,
} from '../firebase/db';
import { testConnection } from '../firebase/config';
import { translations, TranslationDictionary } from '../i18n/translations';

interface ClinicDataContextType {
  clinic: ClinicPublic | null;
  doctors: Doctor[];
  services: Service[];
  faqs: FAQ[];
  language: Language;
  t: TranslationDictionary;
  setLanguage: (lang: Language) => void;
  isLoading: boolean;
  refreshClinicData: () => Promise<void>;
  isLiveDbConnected: boolean;
}

const ClinicDataContext = createContext<ClinicDataContextType | undefined>(undefined);

export const ClinicDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clinic, setClinic] = useState<ClinicPublic | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveDbConnected, setIsLiveDbConnected] = useState(false);

  const setLanguage = (lang: Language) => {
    const safeLang: Language = lang === 'te' ? 'te' : 'en';
    setLanguageState(safeLang);
  };

  const refreshClinicData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [c, d, s, f] = await Promise.all([
        fetchClinicPublic(),
        fetchDoctors(),
        fetchServices(),
        fetchFaqs(),
      ]);
      setClinic(c);
      setDoctors([...d].sort((a, b) => a.displayOrder - b.displayOrder));
      setServices([...s].sort((a, b) => a.displayOrder - b.displayOrder));
      setFaqs([...f].sort((a, b) => a.displayOrder - b.displayOrder));
    } catch (err) {
      console.warn('Error loading clinic data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const connected = await testConnection();
      if (!active) return;
      setIsLiveDbConnected(connected);
      await refreshClinicData();
    })();
    return () => {
      active = false;
    };
  }, [refreshClinicData]);

  const t = translations[language] || translations.en;

  return (
    <ClinicDataContext.Provider
      value={{
        clinic,
        doctors,
        services,
        faqs,
        language,
        t,
        setLanguage,
        isLoading,
        refreshClinicData,
        isLiveDbConnected,
      }}
    >
      {children}
    </ClinicDataContext.Provider>
  );
};

export function useClinicData() {
  const context = useContext(ClinicDataContext);
  if (!context) {
    throw new Error('useClinicData must be used within ClinicDataProvider');
  }
  return context;
}
