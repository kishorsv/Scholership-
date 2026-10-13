import React, { useEffect, useState } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const saved = localStorage.getItem('scholarsetu_theme') || 'system';
    setTheme(saved as any);
    applyTheme(saved);
  }, []);

  const applyTheme = (mode: string) => {
    const root = document.documentElement;
    if (mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const handleToggle = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(next);
    localStorage.setItem('scholarsetu_theme', next);
    applyTheme(next);
  };

  return (
    <button
      onClick={handleToggle}
      title={`Theme: ${theme}. Click to change.`}
      className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-medium"
    >
      {theme === 'light' && <Sun className="w-4 h-4 text-amber-500" />}
      {theme === 'dark' && <Moon className="w-4 h-4 text-teal-400" />}
      {theme === 'system' && <Monitor className="w-4 h-4 text-slate-400" />}
      <span className="hidden sm:inline capitalize">{theme}</span>
    </button>
  );
};
