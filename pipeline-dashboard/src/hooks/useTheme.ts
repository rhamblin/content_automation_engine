import { useEffect } from 'react';
import { usePipelineStore } from './usePipelineState';
import type { Theme } from '../types/pipeline';

const THEME_CLASSES: Record<Theme, string> = {
  circuit: 'theme-circuit',
  cyberpunk: 'theme-cyberpunk',
  modern: 'theme-modern',
  terminal: 'theme-terminal',
};

export function useTheme() {
  const { theme, setTheme } = usePipelineStore();

  useEffect(() => {
    // Remove all theme classes
    Object.values(THEME_CLASSES).forEach((cls) => {
      document.documentElement.classList.remove(cls);
    });
    // Add current theme class
    document.documentElement.classList.add(THEME_CLASSES[theme]);
  }, [theme]);

  return { theme, setTheme };
}
