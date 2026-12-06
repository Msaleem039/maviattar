"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "en" | "fr";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (enText: string, _frText?: string) => string;
  ready: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.setAttribute("translate", "no");
    localStorage.removeItem("omasalahub_lang");
    queueMicrotask(() => setReady(true));
  }, []);

  const t = (enText: string) => enText;

  return (
    <LanguageContext.Provider value={{ lang: "en", setLang: () => {}, t, ready }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      lang: "en" as Language,
      setLang: () => {},
      t: (enText: string) => enText,
      ready: false,
    };
  }
  return context;
};
