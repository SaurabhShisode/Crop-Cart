import { useSyncExternalStore } from 'react';

const KEY = 'cropcartTheme';
const listeners = new Set<() => void>();
const isDark = () => document.documentElement.classList.contains('dark');

function apply(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  listeners.forEach((listener) => listener());
}

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

// Follows the system until the person picks one.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  if (!saved()) apply(event.matches);
});

export function toggleTheme() {
  const dark = !isDark();
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  } catch {
    // It still changes for this visit.
  }
  apply(dark);
}

export const useDark = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, isDark);
