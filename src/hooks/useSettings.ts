import { useCallback, useEffect, useState } from 'react';

export interface KeeplySettings {
  /** Orçamento mensal para compras com garantia (€). 0 = sem orçamento. */
  monthlyBudget: number;
}

const STORAGE_KEY = 'keeply.settings.v1';
const DEFAULT_SETTINGS: KeeplySettings = { monthlyBudget: 0 };
const EVENT_NAME = 'keeply-settings-change';

function readSettings(): KeeplySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<KeeplySettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Preferências guardadas só neste dispositivo (localStorage). */
export function useSettings() {
  const [settings, setSettings] = useState<KeeplySettings>(readSettings);

  useEffect(() => {
    const sync = () => setSettings(readSettings());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const update = useCallback((changes: Partial<KeeplySettings>) => {
    const next = { ...readSettings(), ...changes };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Armazenamento indisponível (modo privado): mantém só em memória.
    }
    setSettings(next);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  return { settings, update };
}
