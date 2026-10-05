import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';
import { tr } from './tr';

export const resources = {
  tr: { translation: tr },
  en: { translation: en },
} as const;

const deviceLanguage = getLocales()[0]?.languageCode;

// `use` here is the i18next plugin API, not React's `use`.
// eslint-disable-next-line import/no-named-as-default-member
void i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage === 'en' ? 'en' : 'tr',
  fallbackLng: 'tr',
  interpolation: { escapeValue: false },
});

export default i18n;
