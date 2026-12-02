/**
 * ThemeContext.jsx – Dark/light theme management.
 *
 * Reads saved theme from localStorage (or OS preference as fallback),
 * applies "dark" class to <html>, persists to localStorage, and notifies
 * an optional server-sync handler registered by AuthProvider.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('duemate_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  const syncHandlerRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('duemate_theme', theme);
  }, [theme]);

  /** Apply a user's saved theme from the server without triggering a redundant PATCH */
  const applyServerTheme = useCallback((serverTheme) => {
    if (serverTheme === 'dark' || serverTheme === 'light') {
      setTheme(serverTheme);
    }
  }, []);

  /** Register callback from AuthProvider to persist user theme changes */
  const registerThemeSync = useCallback((fn) => {
    syncHandlerRef.current = fn;
  }, []);

  const updateTheme = useCallback((nextOrUpdater) => {
    setTheme((prev) => {
      const next = typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater;
      if ((next === 'dark' || next === 'light') && next !== prev && syncHandlerRef.current) {
        syncHandlerRef.current(next);
      }
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    updateTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, [updateTheme]);

  const setDark = useCallback(() => updateTheme('dark'), [updateTheme]);
  const setLight = useCallback(() => updateTheme('light'), [updateTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setDark,
        setLight,
        setTheme: updateTheme,
        applyServerTheme,
        registerThemeSync,
        isDark: theme === 'dark',
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

/** Hook — throws if used outside <ThemeProvider> */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
