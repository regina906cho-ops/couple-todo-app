import { useState, useEffect } from 'react';
import { applyTheme } from '../utils/themes';

const LS_KEY = 'coupletodo_settings';

function load() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || {};
  } catch {
    return {};
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(() => ({
    currentUser: '민정',
    theme: 'A',
    onboarded: false,
    ...load(),
  }));

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(settings));
    applyTheme(settings.theme);
  }, [settings]);

  function setUser(name) {
    setSettings(s => ({ ...s, currentUser: name }));
  }

  function setTheme(key) {
    setSettings(s => ({ ...s, theme: key }));
  }

  function markOnboarded() {
    setSettings(s => ({ ...s, onboarded: true }));
  }

  return { settings, setUser, setTheme, markOnboarded };
}
