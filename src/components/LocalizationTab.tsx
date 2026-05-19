'use client';

import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';
import { LOCALE_MAP, LOCALE_NAMES } from '@/lib/escape';
import { CustomSelect } from '@/components/CustomSelect';

export function LocalizationTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleChange = (field: string, value: string) => {
    dispatch({ type: 'UPDATE_LOCALIZATION', payload: { [field]: value } });
    addChange('modified', t(`localization.fields.${field}`), value);
  };

  const inputLocaleOptions = Object.entries(LOCALE_MAP);

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Globe size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('localization.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('localization.fields.uILanguage')}</label>
          <CustomSelect
            value={state.localization.uiLanguage}
            onChange={(v) => handleChange('uiLanguage', v)}
            options={[
              { value: 'en-US', label: 'English (US)' },
              { value: 'cs-CZ', label: 'Čeština (CZ)' },
              { value: 'de-DE', label: 'Deutsch (DE)' },
              { value: 'sk-SK', label: 'Slovenčina (SK)' },
              { value: 'pl-PL', label: 'Polski (PL)' },
              { value: 'fr-FR', label: 'Français (FR)' },
              { value: 'es-ES', label: 'Español (ES)' },
            ]}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('localization.fields.inputLocale')}</label>
          <CustomSelect
            value={state.localization.inputLocale}
            onChange={(v) => handleChange('inputLocale', v)}
            options={inputLocaleOptions.map(([code]) => ({ value: code, label: LOCALE_NAMES[code] || code }))}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('localization.fields.systemLocale')}</label>
          <CustomSelect
            value={state.localization.systemLocale}
            onChange={(v) => handleChange('systemLocale', v)}
            options={inputLocaleOptions.map(([code]) => ({ value: code, label: LOCALE_NAMES[code] || code }))}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('localization.fields.userLocale')}</label>
          <CustomSelect
            value={state.localization.userLocale}
            onChange={(v) => handleChange('userLocale', v)}
            options={inputLocaleOptions.map(([code]) => ({ value: code, label: LOCALE_NAMES[code] || code }))}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('localization.fields.timezone')}</label>
          <CustomSelect
            value={state.localization.systemLocale}
            onChange={(v) => handleChange('systemLocale', v)}
            options={[
              { value: 'Pacific Standard Time', label: t('localization.timezones.pacific') },
              { value: 'Central European Standard Time', label: t('localization.timezones.central') },
              { value: 'Eastern Standard Time', label: t('localization.timezones.eastern') },
              { value: 'GMT Standard Time', label: t('localization.timezones.gmt') },
              { value: 'Central Standard Time', label: t('localization.timezones.centralUS') },
            ]}
          />
        </motion.div>
      </div>
    </div>
  );
}
