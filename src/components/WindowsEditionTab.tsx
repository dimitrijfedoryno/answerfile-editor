'use client';

import { motion } from 'framer-motion';
import { Monitor } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';
import { CustomSelect } from '@/components/CustomSelect';

export function WindowsEditionTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleChange = (field: string, value: string) => {
    dispatch({ type: 'SET_WINDOWS_EDITION', payload: { ...state.windowsEdition, [field]: value } });
    addChange('modified', t(`windows.fields.${field}`), value);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Monitor size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('windows.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('windows.fields.edition')}</label>
          <CustomSelect
            value={state.windowsEdition.edition}
            onChange={(v) => handleChange('edition', v)}
            options={[
              { value: 'Windows 11 Pro', label: t('windows.editions.pro') },
              { value: 'Windows 11 Pro N', label: t('windows.editions.proN') },
              { value: 'Windows 11 Pro Education', label: t('windows.editions.proEducation') },
              { value: 'Windows 11 Pro for Workstations', label: t('windows.editions.proWorkstation') },
              { value: 'Windows 11 Home', label: t('windows.editions.home') },
              { value: 'Windows 11 Home N', label: t('windows.editions.homeN') },
              { value: 'Windows 11 Enterprise', label: t('windows.editions.enterprise') },
              { value: 'Windows 11 Education', label: t('windows.editions.education') },
            ]}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('windows.fields.productKey')}</label>
          <input
            type="text"
            value={state.windowsEdition.productKey}
            onChange={(e) => handleChange('productKey', e.target.value)}
            className="w-full bg-surface-dark border border-border rounded-xl px-4 h-12 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all font-mono tracking-wider"
            placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
          />
        </motion.div>
      </div>
    </div>
  );
}
