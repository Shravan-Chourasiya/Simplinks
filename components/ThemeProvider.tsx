'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSavedTheme(): Theme | null {
  try {
    const savedTheme = window.localStorage.getItem('simplinks-theme');
    return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null;
  } catch (error) {
    console.warn('Theme preference storage is unavailable:', error);
    return null;
  }
}

function saveTheme(theme: Theme) {
  try {
    window.localStorage.setItem('simplinks-theme', theme);
  } catch (error) {
    console.error('Could not save the theme preference:', error);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light',
  );

  useEffect(() => {
    const root = document.documentElement;
    const savedTheme = getSavedTheme();
    const systemPreference = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (nextTheme: Theme) => {
      root.classList.toggle('dark', nextTheme === 'dark');
      setTheme(nextTheme);
    };

    if (savedTheme) {
      applyTheme(savedTheme);
    } else {
      applyTheme(systemPreference.matches ? 'dark' : 'light');
    }

    const handleSystemChange = (event: MediaQueryListEvent) => {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? 'dark' : 'light');
      }
    };

    systemPreference.addEventListener('change', handleSystemChange);
    return () => systemPreference.removeEventListener('change', handleSystemChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    saveTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    setTheme(nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
