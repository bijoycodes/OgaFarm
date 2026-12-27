/* The chosen app language. English until the user picks another one in the language sheet (/language). */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { LANGS, STRINGS, type Lang, type Strings } from './strings';

interface LangValue { lang: Lang; setLang: (l: Lang) => void; t: Strings; name: string }
const LangCtx = createContext<LangValue>({ lang: 'en', setLang: () => {}, t: STRINGS.en, name: 'English' });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const value = useMemo<LangValue>(() => ({ lang, setLang, t: STRINGS[lang], name: LANGS.find(l => l.key === lang)!.name }), [lang]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
