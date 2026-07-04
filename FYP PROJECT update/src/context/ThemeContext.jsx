import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Theme Context for Dark/Light Mode Toggle
 * Provides enterprise-grade theme management with persistence
 */

const ThemeContext = createContext(undefined);

export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light'
};

// Theme color tokens
export const THEME_COLORS = {
  dark: {
    background: '#000000',
    backgroundAlt: '#0C0F14',
    surface: '#0C0F14',
    surfaceAlt: '#13171F',
    card: '#0C0F14',
    cardAlt: '#1F2430',
    text: '#FFFFFF',
    textSecondary: '#A7ABB3',
    textMuted: '#6B7280',
    border: '#1F2430',
    borderLight: '#2A3540',
    accent: '#E5E7EB',
    hover: '#1F2430',
    active: '#2A3540',
    shadow: 'rgba(0, 0, 0, 0.5)',
    sidebar: '#0C0F14',
    sidebarText: '#FFFFFF',
    sidebarHover: '#1F2430',
    sidebarActive: '#2A3540',
  },
  light: {
    background: '#FAFAFA',
    backgroundAlt: '#F5F5F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F5F5F5',
    card: '#FFFFFF',
    cardAlt: '#F5F5F5',
    text: '#212121',
    textSecondary: '#616161',
    textMuted: '#757575',
    border: '#E0E0E0',
    borderLight: '#EEEEEE',
    accent: '#424242',
    hover: '#EEEEEE',
    active: '#E0E0E0',
    shadow: 'rgba(0, 0, 0, 0.1)',
    sidebar: '#FFFFFF',
    sidebarText: '#212121',
    sidebarHover: '#F5F5F5',
    sidebarActive: '#EEEEEE',
  }
};

export function ThemeProvider({ children }) {
  // Initialize theme from localStorage, default to dark
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      return savedTheme === THEMES.LIGHT ? THEMES.LIGHT : THEMES.DARK;
    }
    return THEMES.DARK;
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  // Apply theme to DOM and CSS variables
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const colors = THEME_COLORS[theme];

    // Enable smooth transition
    setIsTransitioning(true);
    
    // Add transition class for smooth effect
    root.classList.add('theme-transitioning');

    // Update CSS custom properties
    root.style.setProperty('--theme-background', colors.background);
    root.style.setProperty('--theme-background-alt', colors.backgroundAlt);
    root.style.setProperty('--theme-surface', colors.surface);
    root.style.setProperty('--theme-surface-alt', colors.surfaceAlt);
    root.style.setProperty('--theme-card', colors.card);
    root.style.setProperty('--theme-card-alt', colors.cardAlt);
    root.style.setProperty('--theme-text', colors.text);
    root.style.setProperty('--theme-text-secondary', colors.textSecondary);
    root.style.setProperty('--theme-text-muted', colors.textMuted);
    root.style.setProperty('--theme-border', colors.border);
    root.style.setProperty('--theme-border-light', colors.borderLight);
    root.style.setProperty('--theme-accent', colors.accent);
    root.style.setProperty('--theme-hover', colors.hover);
    root.style.setProperty('--theme-active', colors.active);
    root.style.setProperty('--theme-shadow', colors.shadow);
    root.style.setProperty('--theme-sidebar', colors.sidebar);
    root.style.setProperty('--theme-sidebar-text', colors.sidebarText);
    root.style.setProperty('--theme-sidebar-hover', colors.sidebarHover);
    root.style.setProperty('--theme-sidebar-active', colors.sidebarActive);

    // Update body classes
    if (theme === THEMES.DARK) {
      body.classList.add('dark-theme');
      body.classList.remove('light-theme');
      root.classList.add('dark');
      root.classList.remove('light');
      body.style.backgroundColor = colors.background;
      body.style.color = colors.text;
    } else {
      body.classList.add('light-theme');
      body.classList.remove('dark-theme');
      root.classList.add('light');
      root.classList.remove('dark');
      body.style.backgroundColor = colors.background;
      body.style.color = colors.text;
    }

    // Store preference
    localStorage.setItem('theme', theme);

    // Remove transition class after animation
    const timer = setTimeout(() => {
      root.classList.remove('theme-transitioning');
      setIsTransitioning(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [theme]);

  // Toggle theme
  const toggleTheme = () => {
    setTheme(prev => prev === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK);
  };

  // Set specific theme
  const setThemeMode = (newTheme) => {
    if (newTheme === THEMES.DARK || newTheme === THEMES.LIGHT) {
      setTheme(newTheme);
    }
  };

  const isDark = theme === THEMES.DARK;
  const isLight = theme === THEMES.LIGHT;
  const colors = THEME_COLORS[theme];

  const value = {
    theme,
    isDark,
    isLight,
    isTransitioning,
    colors,
    toggleTheme,
    setTheme: setThemeMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook for using theme
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Export default
export default ThemeContext;
