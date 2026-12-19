import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export interface SiteCourse {
  title: string;
  duration: string;
  routine: string;
  instructor: string;
  fee: number;
}

export interface SiteSettings {
  phone1: string;
  phone2: string;
  whatsapp: string;
  email: string;
  instructor: string;
  address: string;
  plusCode: string;
  youtubeUrl: string;
  facebookUrl: string;
  smartAppUrl: string;
  courses: SiteCourse[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  phone1: '01711-111906',
  phone2: '01818-184162',
  whatsapp: '01711-111906',
  email: 'supan.irscb@gmail.com',
  instructor: 'Supan Sir',
  address: "'Hira Manzil', 709, East Medda, Brahmanbaria-3400, Bangladesh",
  plusCode: 'X4M6+CRH',
  youtubeUrl: 'https://www.youtube.com/@EnglishPioneerLanguageClassroom',
  facebookUrl: 'https://www.facebook.com/',
  smartAppUrl: 'https://edunexus-ai-khup.vercel.app',
  courses: [
    { title: 'Spoken English Course', duration: '3 months', routine: 'Saturday, Monday & Wednesday', instructor: 'Supan Sir', fee: 3500 },
    { title: 'Academic English', duration: '4 months', routine: 'Sunday, Tuesday & Thursday', instructor: 'Supan Sir', fee: 4000 },
  ],
};

function mergeSettings(data: Partial<SiteSettings> | undefined): SiteSettings {
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
    courses: Array.isArray(data?.courses) ? data.courses : DEFAULT_SITE_SETTINGS.courses,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const snapshot = await getDoc(doc(db, 'site_settings', 'main'));
  return mergeSettings(snapshot.exists() ? (snapshot.data() as Partial<SiteSettings>) : undefined);
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  await setDoc(doc(db, 'site_settings', 'main'), settings);
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSiteSettings()
      .then((next) => {
        if (active) setSettings(next);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { settings, loading, refresh: async () => setSettings(await getSiteSettings()) };
}
