import { useEffect, useState } from 'react';
import type { Theme } from '../types/catalog';

export function useTheme(): { theme: Theme; changeTheme: (value: Theme) => void } {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const value = localStorage.getItem('graduation-project-theme');
      return value === 'dark' || value === 'light' ? value : 'system';
    } catch { return 'system'; }
  });
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (): void => {
      document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
    };
    apply();
    media.addEventListener('change', apply);
    return (): void => media.removeEventListener('change', apply);
  }, [theme]);
  const changeTheme = (value: Theme): void => {
    setTheme(value);
    try { localStorage.setItem('graduation-project-theme', value); }
    catch { document.documentElement.dataset.themePersistence = 'session'; }
  };
  return { theme, changeTheme };
}
