import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext();

const LIGHT = {
  background: "#F7FAFC",
  card: "#FFFFFF",
  text: "#2D3748",
  textSecondary: "#4A5568",
  textMuted: "#A0AEC0",
  border: "#E2E8F0",
  primary: "#1A365D",
  primaryLight: "#2A4365",
  accent: "#ECC94B",
  success: "#38A169",
  danger: "#E53E3E",
};

const DARK = {
  background: "#1A202C",
  card: "#2D3748",
  text: "#E2E8F0",
  textSecondary: "#CBD5E0",
  textMuted: "#718096",
  border: "#4A5568",
  primary: "#2B6CB0",
  primaryLight: "#3182CE",
  accent: "#ECC94B",
  success: "#48BB78",
  danger: "#FC8181",
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("theme").then((val) => {
      if (val === "dark") setIsDark(true);
    });
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    AsyncStorage.setItem("theme", next ? "dark" : "light");
  };

  const colors = isDark ? DARK : LIGHT;

  return (
    <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
