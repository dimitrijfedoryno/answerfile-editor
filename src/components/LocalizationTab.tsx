'use client';

import { motion } from 'framer-motion';
import { Globe, Keyboard, Languages, MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { localeToInputLocale } from '@/lib/escape';

const LOCALES = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'cs-CZ', label: 'Čeština (Czech)' },
  { value: 'de-DE', label: 'Deutsch (German)' },
  { value: 'fr-FR', label: 'Français (French)' },
  { value: 'es-ES', label: 'Español (Spanish)' },
  { value: 'it-IT', label: 'Italiano (Italian)' },
  { value: 'pl-PL', label: 'Polski (Polish)' },
  { value: 'pt-BR', label: 'Português (Brazil)' },
  { value: 'ru-RU', label: 'Русский (Russian)' },
  { value: 'ja-JP', label: '日本語 (Japanese)' },
  { value: 'ko-KR', label: '한국어 (Korean)' },
  { value: 'zh-CN', label: '中文 (Chinese)' },
  { value: 'nl-NL', label: 'Nederlands (Dutch)' },
  { value: 'sv-SE', label: 'Svenska (Swedish)' },
  { value: 'da-DK', label: 'Dansk (Danish)' },
  { value: 'tr-TR', label: 'Türkçe (Turkish)' },
];

interface LocaleSelectProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: string;
  onChange: (val: string) => void;
  delay: number;
}

function LocaleSelect({ icon, label, description, value, onChange, delay }: LocaleSelectProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="p-4 rounded-xl bg-surface border border-border"
    >
      <div className="flex items-start gap-3 mb-3">
        <span className="mt-0.5 text-accent">{icon}</span>
        <div>
          <p className="text-sm font-medium text-text">{label}</p>
          <p className="text-xs text-text-muted">{description}</p>
        </div>
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors appearance-none"
      >
        {LOCALES.map((l) => (
          <option key={l.value} value={l.value}>
            {l.label}
          </option>
        ))}
      </select>
    </motion.div>
  );
}

export function LocalizationTab() {
  const { state, dispatch, addChange } = useApp();
  const loc = state.localization;

  const update = (key: string, val: string) => {
    const patch: Record<string, string> = { [key]: val };
    if (key === 'uiLanguage' || key === 'systemLocale') {
      patch.inputLocale = localeToInputLocale(val);
    }
    dispatch({ type: 'UPDATE_LOCALIZATION', payload: patch as unknown as Partial<import('@/lib/types').LocalizationSettings> });
    addChange('modified', `Locale: ${key}`, `Set to ${val}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Globe size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Language, Region &amp; Keyboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <LocaleSelect
          icon={<Languages size={18} />}
          label="Setup UI Language"
          description="Language shown during installation"
          value={loc.setupUILanguage}
          onChange={(v) => update('setupUILanguage', v)}
          delay={0}
        />
        <LocaleSelect
          icon={<Languages size={18} />}
          label="System UI Language"
          description="Default language for the installed OS"
          value={loc.uiLanguage}
          onChange={(v) => update('uiLanguage', v)}
          delay={0.05}
        />
        <LocaleSelect
          icon={<MapPin size={18} />}
          label="System Locale"
          description="Locale for date, time, and currency format"
          value={loc.systemLocale}
          onChange={(v) => update('systemLocale', v)}
          delay={0.1}
        />
        <LocaleSelect
          icon={<MapPin size={18} />}
          label="User Locale"
          description="Per-user locale for the default profile"
          value={loc.userLocale}
          onChange={(v) => update('userLocale', v)}
          delay={0.15}
        />
        <LocaleSelect
          icon={<Keyboard size={18} />}
          label="Input / Keyboard Layout"
          description="Default keyboard layout (auto-syncs with UI language)"
          value={loc.inputLocale}
          onChange={(v) => update('inputLocale', v)}
          delay={0.2}
        />
      </div>
    </div>
  );
}
