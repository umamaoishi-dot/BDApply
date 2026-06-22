import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type SubjectGroup = 'science' | 'business' | 'humanities' | '';

export interface Profile {
  name: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  fatherName: string;
  motherName: string;
  district: string;
  division: string;
  sscBoard: string;
  sscYear: string;
  sscGPA: string;
  sscGroup: SubjectGroup;
  sscInstitute: string;
  hscBoard: string;
  hscYear: string;
  hscGPA: string;
  hscGroup: SubjectGroup;
  hscInstitute: string;
}

export type ApplicationStatus = 'submitted' | 'under-review' | 'admitted' | 'rejected' | 'waitlisted';

export interface Application {
  id: string;
  universityId: string;
  universityName: string;
  universityShortName: string;
  program: string;
  status: ApplicationStatus;
  appliedAt: string;
  deadline: string;
  applicationFee: number;
  primaryColor: string;
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  studentDistrict: string;
  studentDivision: string;
  studentDOB: string;
  fatherName: string;
  motherName: string;
  sscGPA: string;
  sscBoard: string;
  sscGroup: string;
  sscYear: string;
  sscInstitute: string;
  hscGPA: string;
  hscBoard: string;
  hscGroup: string;
  hscYear: string;
  hscInstitute: string;
  portalNote: string;
}

interface AppContextType {
  profile: Profile;
  setProfile: (profile: Profile) => Promise<void>;
  applications: Application[];
  addApplication: (app: Omit<Application, 'id' | 'appliedAt' | 'portalNote'>) => Promise<void>;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => Promise<void>;
  updateApplicationNote: (id: string, note: string) => Promise<void>;
  removeApplication: (id: string) => Promise<void>;
  hasApplied: (universityId: string) => boolean;
  profileCompletion: number;
  loaded: boolean;
}

const defaultProfile: Profile = {
  name: '', phone: '', email: '', dateOfBirth: '',
  fatherName: '', motherName: '', district: '', division: '',
  sscBoard: '', sscYear: '', sscGPA: '', sscGroup: '', sscInstitute: '',
  hscBoard: '', hscYear: '', hscGPA: '', hscGroup: '', hscInstitute: '',
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<Profile>(defaultProfile);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileData, appsData] = await Promise.all([
          AsyncStorage.getItem('bdapply_profile'),
          AsyncStorage.getItem('bdapply_applications'),
        ]);
        if (profileData) setProfileState(JSON.parse(profileData));
        if (appsData) setApplications(JSON.parse(appsData));
      } catch {}
      setLoaded(true);
    };
    load();
  }, []);

  const setProfile = async (p: Profile) => {
    setProfileState(p);
    await AsyncStorage.setItem('bdapply_profile', JSON.stringify(p));
  };

  const addApplication = async (app: Omit<Application, 'id' | 'appliedAt' | 'portalNote'>) => {
    const newApp: Application = {
      ...app,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      appliedAt: new Date().toISOString(),
      portalNote: '',
    };
    const updated = [...applications, newApp];
    setApplications(updated);
    await AsyncStorage.setItem('bdapply_applications', JSON.stringify(updated));
  };

  const updateApplicationStatus = async (id: string, status: ApplicationStatus) => {
    const updated = applications.map(a => a.id === id ? { ...a, status } : a);
    setApplications(updated);
    await AsyncStorage.setItem('bdapply_applications', JSON.stringify(updated));
  };

  const updateApplicationNote = async (id: string, note: string) => {
    const updated = applications.map(a => a.id === id ? { ...a, portalNote: note } : a);
    setApplications(updated);
    await AsyncStorage.setItem('bdapply_applications', JSON.stringify(updated));
  };

  const removeApplication = async (id: string) => {
    const updated = applications.filter(a => a.id !== id);
    setApplications(updated);
    await AsyncStorage.setItem('bdapply_applications', JSON.stringify(updated));
  };

  const hasApplied = (universityId: string) =>
    applications.some(a => a.universityId === universityId);

  const profileCompletion = (() => {
    const fields = [
      profile.name, profile.phone, profile.email, profile.dateOfBirth,
      profile.fatherName, profile.motherName, profile.district, profile.division,
      profile.sscBoard, profile.sscYear, profile.sscGPA, profile.sscGroup, profile.sscInstitute,
      profile.hscBoard, profile.hscYear, profile.hscGPA, profile.hscGroup, profile.hscInstitute,
    ];
    const filled = fields.filter(f => f && (f as string).length > 0).length;
    return Math.round((filled / fields.length) * 100);
  })();

  return (
    <AppContext.Provider value={{
      profile, setProfile, applications,
      addApplication, updateApplicationStatus, updateApplicationNote, removeApplication,
      hasApplied, profileCompletion, loaded,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
