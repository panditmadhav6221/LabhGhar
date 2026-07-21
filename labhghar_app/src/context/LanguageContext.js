import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import en from "../i18n/en";
import hi from "../i18n/hi";

export const LanguageContext = createContext();

const translations = { en, hi };

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    AsyncStorage.getItem("language").then((val) => {
      if (val === "hi" || val === "en") setLang(val);
    });
  }, []);

  const toggleLanguage = () => {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    AsyncStorage.setItem("language", next);
  };

  const rawT = translations[lang];
  const t = Object.assign(
    (en, hi) => (lang === "hi" ? hi : en),
    rawT
  );

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
