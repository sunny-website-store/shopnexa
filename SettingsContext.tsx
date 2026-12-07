import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import type { Settings } from './types';
const FALLBACK: Settings = {
  id: 1,
  store_name: 'ShopNexa',
  store_email: 'support@shopnexa.com',
  store_phone: '',
  store_address: '',
  whatsapp_number: '',
  instagram_url: '',
  facebook_url: '',
  youtube_url: '',
  payment_bank_name: '',
  payment_account_name: '',
  payment_account_number: '',
  payment_instructions: '',
  cod_enabled: true,
  bank_transfer_enabled: true,
  shipping_fee: 12,
  free_shipping_threshold: 300,
  currency: 'USD',
};

interface SettingsContextValue {
  settings: Settings;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(FALLBACK);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
    if (!error && data) setSettings(data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
