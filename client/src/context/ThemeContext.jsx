import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [fontSize, setFontSize] = useState('md');
  const [contrast, setContrast] = useState('normal');
  const [isReady, setIsReady] = useState(false);

  // Hydrate from localStorage on mount (sync with script in index.html)
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedFontSize = localStorage.getItem('fontSize') || 'md';
    const savedContrast = localStorage.getItem('contrast') || 'normal';

    setTheme(savedTheme);
    setFontSize(savedFontSize);
    setContrast(savedContrast);

    // Apply to document (should already be set by index.html script)
    applyTheme(savedTheme, savedFontSize, savedContrast);
    setIsReady(true);
  }, []);

  const applyTheme = (newTheme, newFontSize, newContrast) => {
    const html = document.documentElement;

    // Apply theme
    if (newTheme === 'dark') {
      html.setAttribute('data-theme', 'dark');
    } else {
      html.removeAttribute('data-theme');
    }

    // Apply font size
    html.setAttribute('data-font-size', newFontSize);

    // Apply contrast
    if (newContrast === 'high') {
      html.setAttribute('data-contrast', 'high');
    } else {
      html.removeAttribute('data-contrast');
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme, fontSize, contrast);
  };

  const updateFontSize = (newSize) => {
    setFontSize(newSize);
    localStorage.setItem('fontSize', newSize);
    applyTheme(theme, newSize, contrast);
  };

  const toggleContrast = () => {
    const newContrast = contrast === 'normal' ? 'high' : 'normal';
    setContrast(newContrast);
    localStorage.setItem('contrast', newContrast);
    applyTheme(theme, fontSize, newContrast);
  };

  const value = {
    theme,
    fontSize,
    contrast,
    toggleTheme,
    updateFontSize,
    toggleContrast,
    isReady,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
