"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { en, TranslationKey } from "@/i18n/en";
import { hi } from "@/i18n/hi";

export type Language = "en" | "hi";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: TranslationKey) => en[key] || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("cricket_hustle_lang");
      if (stored === "en" || stored === "hi") {
        setLanguageState(stored);
      }
    } catch {
      // fallback
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("cricket_hustle_lang", lang);
    } catch {
      // ignore
    }
  };

  const t = (key: TranslationKey): string => {
    const dict = language === "hi" ? hi : en;
    return dict[key] || en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div className={language === "hi" ? "font-hindi" : ""}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
