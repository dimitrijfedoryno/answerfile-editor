'use client';

import { motion } from 'framer-motion';
import {
  ShieldCheck, ShieldX, EyeOff, Cpu, HardDrive, MemoryStick,
  Sparkles, Circle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GeneralSettings } from '@/lib/types';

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
      className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border hover:border-accent/30 transition-all group"
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 ${checked ? 'text-accent' : 'text-text-dim'}`}>
          {icon}
        </span>
        <div>
          <p className="text-sm font-medium text-text">{label}</p>
          <p className="text-xs text-text-muted mt-0.5">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-12 h-6 rounded-full transition-colors duration-300 ${
          checked ? 'bg-accent' : 'bg-border'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-300 shadow-md ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </motion.div>
  );
}

const SETTINGS: {
  key: keyof GeneralSettings;
  icon: React.ReactNode;
  label: string;
  description: string;
}[] = [
  {
    key: 'bypassTPMCheck',
    icon: <ShieldX size={18} />,
    label: 'Bypass TPM Check',
    description: 'Disable TPM 2.0 requirement for Windows 11 installation',
  },
  {
    key: 'bypassSecureBootCheck',
    icon: <ShieldCheck size={18} />,
    label: 'Bypass Secure Boot Check',
    description: 'Disable Secure Boot requirement for Windows 11 installation',
  },
  {
    key: 'bypassRAMCheck',
    icon: <MemoryStick size={18} />,
    label: 'Bypass RAM Check',
    description: 'Disable minimum RAM requirement (4GB) check',
  },
  {
    key: 'bypassStorageCheck',
    icon: <HardDrive size={18} />,
    label: 'Bypass Storage Check',
    description: 'Disable minimum storage space requirement (64GB)',
  },
  {
    key: 'bypassCPUCheck',
    icon: <Cpu size={18} />,
    label: 'Bypass CPU Check',
    description: 'Disable CPU generation requirement check',
  },
  {
    key: 'hideEULA',
    icon: <EyeOff size={18} />,
    label: 'Skip EULA / OOBE',
    description: 'Automatically accept EULA and skip OOBE screens',
  },
];

export function GeneralTab() {
  const { state, dispatch, addChange } = useApp();

  const handleToggle = (key: keyof GeneralSettings, checked: boolean) => {
    const setting = SETTINGS.find((s) => s.key === key);
    dispatch({ type: 'UPDATE_GENERAL', payload: { [key]: checked } });
    addChange('toggled', setting?.label || key, checked ? 'Enabled' : 'Disabled');
  };

  const selectPreset = (preset: 'minimal' | 'default') => {
    dispatch({ type: 'SET_PRESET', payload: preset });
    addChange('modified', 'Configuration Preset', preset === 'minimal' ? 'Switched to Minimal (interactive)' : 'Switched to Default (automated)');
  };

  return (
    <div className="space-y-5">
      {/* Preset selector */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={18} className="text-gold" />
          <h3 className="text-sm font-semibold text-text">Configuration Preset</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => selectPreset('minimal')}
            className={`relative text-left p-4 rounded-xl border-2 transition-all duration-300 ${
              state.preset === 'minimal'
                ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                : 'border-border bg-surface/50 hover:border-zinc-600'
            }`}
          >
            {state.preset === 'minimal' && (
              <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-gold flex items-center justify-center">
                <Circle size={8} className="fill-black" />
              </span>
            )}
            <div className="flex items-center gap-2 mb-1.5">
              <Circle size={14} className={state.preset === 'minimal' ? 'text-gold' : 'text-text-dim'} />
              <p className={`text-sm font-semibold ${state.preset === 'minimal' ? 'text-white' : 'text-text'}`}>
                Clean Windows (Minimal)
              </p>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Interactive installation. Preserves standard Windows setup flow, no bloatware removal or system changes. Ideal for a clean, unaltered environment.
            </p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => selectPreset('default')}
            className={`relative text-left p-4 rounded-xl border-2 transition-all duration-300 ${
              state.preset === 'default'
                ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                : 'border-border bg-surface/50 hover:border-zinc-600'
            }`}
          >
            {state.preset === 'default' && (
              <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-gold flex items-center justify-center">
                <Circle size={8} className="fill-black" />
              </span>
            )}
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles size={14} className={state.preset === 'default' ? 'text-gold' : 'text-text-dim'} />
              <p className={`text-sm font-semibold ${state.preset === 'default' ? 'text-white' : 'text-text'}`}>
                Optimized Windows (Default)
              </p>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Fully automated installation. Creates local admin accounts, skips OOBE, and enables basic debloat and optimizations.
            </p>
          </motion.button>
        </div>
      </div>

      {/* Bypasses */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck size={20} className="text-accent" />
          <h2 className="text-lg font-semibold">Installation Bypasses</h2>
          <span className="text-xs text-text-dim ml-auto">
            Windows 11 hardware requirement overrides
          </span>
        </div>

        {SETTINGS.map((setting, idx) => (
          <ToggleRow
            key={setting.key}
            icon={setting.icon}
            label={setting.label}
            description={setting.description}
            checked={state.general[setting.key]}
            onChange={(checked) => handleToggle(setting.key, checked)}
            delay={idx * 0.05}
          />
        ))}
      </div>
    </div>
  );
}
