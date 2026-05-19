'use client';

import { motion } from 'framer-motion';
import {
  ShieldCheck, ShieldX, EyeOff, Cpu, HardDrive, MemoryStick,
  Sparkles, Circle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GeneralSettings } from '@/lib/types';
import { useTranslation } from '@/hooks/useTranslation';

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  delay?: number;
}

function ToggleRow({ icon, label, description, checked, onChange, delay = 0 }: ToggleRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center justify-between p-6 md:p-8 rounded-2xl bg-surface border border-border hover:border-accent/30 transition-all group"
    >
      <div className="flex items-start gap-4">
        <span className={`mt-1 ${checked ? 'text-accent' : 'text-text-dim'}`}>{icon}</span>
        <div>
          <p className="text-base font-medium text-text">{label}</p>
          <p className="text-sm text-text-muted mt-1.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-14 h-7 rounded-full transition-colors duration-300 ${checked ? 'bg-accent' : 'bg-border'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md ${checked ? 'translate-x-7' : 'translate-x-0'}`} />
      </button>
    </motion.div>
  );
}

const SETTINGS: {
  key: keyof GeneralSettings;
  icon: React.ReactNode;
  labelKey: string;
  descKey: string;
}[] = [
  { key: 'bypassTPMCheck', icon: <ShieldX size={22} />, labelKey: 'general.toggles.bypassTPMCheck.label', descKey: 'general.toggles.bypassTPMCheck.desc' },
  { key: 'bypassSecureBootCheck', icon: <ShieldCheck size={22} />, labelKey: 'general.toggles.bypassSecureBootCheck.label', descKey: 'general.toggles.bypassSecureBootCheck.desc' },
  { key: 'bypassRAMCheck', icon: <MemoryStick size={22} />, labelKey: 'general.toggles.bypassRAMCheck.label', descKey: 'general.toggles.bypassRAMCheck.desc' },
  { key: 'bypassStorageCheck', icon: <HardDrive size={22} />, labelKey: 'general.toggles.bypassStorageCheck.label', descKey: 'general.toggles.bypassStorageCheck.desc' },
  { key: 'bypassCPUCheck', icon: <Cpu size={22} />, labelKey: 'general.toggles.bypassCPUCheck.label', descKey: 'general.toggles.bypassCPUCheck.desc' },
  { key: 'hideEULA', icon: <EyeOff size={22} />, labelKey: 'general.toggles.hideEULA.label', descKey: 'general.toggles.hideEULA.desc' },
];

export function GeneralTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleToggle = (key: keyof GeneralSettings, checked: boolean) => {
    const setting = SETTINGS.find((s) => s.key === key);
    dispatch({ type: 'UPDATE_GENERAL', payload: { [key]: checked } });
    addChange('toggled', setting ? t(setting.labelKey) : key, checked ? t('common.enabled') : t('common.disabled'));
  };

  const selectPreset = (preset: 'minimal' | 'default') => {
    dispatch({ type: 'SET_PRESET', payload: preset });
    addChange('modified', t('general.presets.title'), preset === 'minimal' ? t('general.change.minimal') : t('general.change.default'));
  };

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Sparkles size={22} className="text-gold" />
          <h3 className="text-xl md:text-2xl font-semibold tracking-wide text-text">{t('general.presets.title')}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => selectPreset('minimal')}
            className={`relative text-left p-8 rounded-2xl border-2 transition-all duration-300 ${state.preset === 'minimal' ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'border-border bg-surface/50 hover:border-zinc-600'}`}
          >
            {state.preset === 'minimal' && (
              <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                <Circle size={10} className="fill-black" />
              </span>
            )}
            <div className="flex items-center gap-3 mb-3">
              <Circle size={16} className={state.preset === 'minimal' ? 'text-gold' : 'text-text-dim'} />
              <p className={`text-base font-semibold ${state.preset === 'minimal' ? 'text-white' : 'text-text'}`}>{t('general.presets.minimal.title')}</p>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">{t('general.presets.minimal.desc')}</p>
          </motion.button>
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => selectPreset('default')}
            className={`relative text-left p-8 rounded-2xl border-2 transition-all duration-300 ${state.preset === 'default' ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'border-border bg-surface/50 hover:border-zinc-600'}`}
          >
            {state.preset === 'default' && (
              <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                <Circle size={10} className="fill-black" />
              </span>
            )}
            <div className="flex items-center gap-3 mb-3">
              <Sparkles size={16} className={state.preset === 'default' ? 'text-gold' : 'text-text-dim'} />
              <p className={`text-base font-semibold ${state.preset === 'default' ? 'text-white' : 'text-text'}`}>{t('general.presets.default.title')}</p>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">{t('general.presets.default.desc')}</p>
          </motion.button>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-8">
          <ShieldCheck size={24} className="text-accent" />
          <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('general.bypasses.title')}</h2>
          <span className="text-sm text-text-dim ml-auto">{t('general.bypasses.subtitle')}</span>
        </div>
        {SETTINGS.map((setting, idx) => (
          <ToggleRow
            key={setting.key}
            icon={setting.icon}
            label={t(setting.labelKey)}
            description={t(setting.descKey)}
            checked={state.general[setting.key]}
            onChange={(checked) => handleToggle(setting.key, checked)}
            delay={idx * 0.05}
          />
        ))}
      </div>
    </div>
  );
}
