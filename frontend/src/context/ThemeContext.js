// frontend/src/context/ThemeContext.js
import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const themes = {
  dark: {
    name: "dark",
    bg: "#0f0f0f",
    bg2: "#121212",
    card: "#1a1a1a",
    card2: "#1c1c1c",
    border: "#2a2a2a",
    text: "#ffffff",
    textMuted: "#888888",
    textSub: "#cccccc",
    accent: "#f5c518",
    sidebar: "#111111",
    input: "#1a1a1a",
    inputBorder: "#444444",
    tableHead: "#1f1f1f",
    success: "#28a745",
    danger: "#dc3545",
    warning: "#F5A623",
  },
  light: {
    name: "light",
    bg: "#f4f4f4",
    bg2: "#ffffff",
    card: "#ffffff",
    card2: "#f9f9f9",
    border: "#e0e0e0",
    text: "#1a1a1a",
    textMuted: "#666666",
    textSub: "#444444",
    accent: "#d4a017",
    sidebar: "#ffffff",
    input: "#ffffff",
    inputBorder: "#cccccc",
    tableHead: "#f0f0f0",
    success: "#1e7e34",
    danger: "#c82333",
    warning: "#d4860a",
  },
};

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState(
    localStorage.getItem("theme") || "dark"
  );

  const theme = themes[themeName];

  const toggleTheme = () => {
    const next = themeName === "dark" ? "light" : "dark";
    setThemeName(next);
    localStorage.setItem("theme", next);
  };

  // Apply bg to body so no white flash
  useEffect(() => {
    document.body.style.background = theme.bg;
    document.body.style.color = theme.text;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, themeName, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}