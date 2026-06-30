import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext();

const LIGHT = {
  background: "#F5F5F5",
  card: "#FFFFFF",
  text: "#1A1A1A",
  textSecondary: "#444444",
  textMuted: "#888888",
  border: "#D0D0D0",
  primary: "#000080",
  primaryLight: "#0000A0",
  accent: "#FF9933",
  success: "#138808",
  danger: "#CC0000",
  saffron: "#FF9933",
  green: "#138808",
  navyBlue: "#000080",
  white: "#FFFFFF",
  headerGradientStart: "#000080",
  headerGradientEnd: "#000060",
  tabBarActive: "#000080",
  tabBarInactive: "#888888",
};

const DARK = {
  background: "#0D1B2A",
  card: "#1B2838",
  text: "#E0E0E0",
  textSecondary: "#B0B0B0",
  textMuted: "#707070",
  border: "#2A3A4A",
  primary: "#4D9DE0",
  primaryLight: "#5AABEE",
  accent: "#FFB366",
  success: "#4CAF50",
  danger: "#EF5350",
  saffron: "#FFB366",
  green: "#4CAF50",
  navyBlue: "#4D9DE0",
  white: "#FFFFFF",
  headerGradientStart: "#0D1B2A",
  headerGradientEnd: "#1B2838",
  tabBarActive: "#4D9DE0",
  tabBarInactive: "#707070",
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
