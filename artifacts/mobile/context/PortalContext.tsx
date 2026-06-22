import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface PortalContextType {
  activeUniversityId: string | null;
  login: (universityId: string) => Promise<void>;
  logout: () => Promise<void>;
  portalLoaded: boolean;
}

const PortalContext = createContext<PortalContextType | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [activeUniversityId, setActiveUniversityId] = useState<string | null>(null);
  const [portalLoaded, setPortalLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('bdapply_portal_university').then(v => {
      if (v) setActiveUniversityId(v);
      setPortalLoaded(true);
    });
  }, []);

  const login = async (universityId: string) => {
    setActiveUniversityId(universityId);
    await AsyncStorage.setItem('bdapply_portal_university', universityId);
  };

  const logout = async () => {
    setActiveUniversityId(null);
    await AsyncStorage.removeItem('bdapply_portal_university');
  };

  return (
    <PortalContext.Provider value={{ activeUniversityId, login, logout, portalLoaded }}>
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
