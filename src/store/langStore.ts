import { create } from 'zustand';
import type { Lang } from '@/types';

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const getInitialLang = (): Lang => {
  const stored = localStorage.getItem('lms_lang') as Lang;
  if (['uz', 'ru', 'en'].includes(stored)) return stored;
  return 'uz';
};

export const useLangStore = create<LangState>((set) => ({
  lang: getInitialLang(),
  setLang: (lang) => {
    localStorage.setItem('lms_lang', lang);
    set({ lang });
  },
}));
