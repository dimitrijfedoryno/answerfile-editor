'use client';

import { motion } from 'framer-motion';
import { HardDrive, Cpu } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';
import { CustomSelect } from '@/components/CustomSelect';

export function StorageTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const updateDisk = (field: string, value: string) => {
    dispatch({ type: 'SET_DISK_CONFIG', payload: { ...state.diskConfig, [field]: value } });
    addChange('modified', t(`storage.${field}`), value);
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <HardDrive size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('storage.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">
            {t('storage.mode')}
            <span className="text-text-dim/50 ml-2">({t('storage.modeHint')})</span>
          </label>
          <CustomSelect
            value={state.diskConfig.mode}
            onChange={(v) => updateDisk('mode', v)}
            options={[
              { value: 'keep', label: t('storage.keep') },
              { value: 'auto', label: t('storage.auto') },
            ]}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-8 rounded-2xl bg-surface border border-border"
        >
          <label className="text-sm font-medium text-text-dim mb-3 block">{t('storage.partitionScheme')}</label>
          <CustomSelect
            value={state.diskConfig.firmware}
            onChange={(v) => updateDisk('firmware', v)}
            options={[
              { value: 'UEFI', label: t('storage.uefi') },
              { value: 'BIOS', label: t('storage.bios') },
            ]}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-1 md:col-span-2 p-8 rounded-2xl bg-blue-950/20 border border-blue-500/20"
        >
          <div className="flex items-start gap-4">
            <Cpu size={22} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-blue-300/80 leading-relaxed">{t('storage.info')}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
