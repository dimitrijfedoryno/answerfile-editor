'use client';

import { motion } from 'framer-motion';
import { Cpu, Wand2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function UXDeepTweaksTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const ux = state.uxDeepTweaks as unknown as Record<string, string | boolean>;

  const handleToggle = (field: string, checked: boolean) => {
    dispatch({ type: 'SET_UX_DEEP_TWEAKS', payload: { ...state.uxDeepTweaks, [field]: checked } });
    addChange('toggled', t(`ux.toggles.${field}.label`), checked ? t('common.enabled') : t('common.disabled'));
  };

  const toggles: { key: string; icon: React.ReactNode; labelKey: string; descKey: string }[] = [
    { key: 'skipFirstLoginAnimation', icon: <Cpu size={22} />, labelKey: 'ux.toggles.skipFirstLogin.label', descKey: 'ux.toggles.skipFirstLogin.desc' },
    { key: 'classicContextMenu', icon: <Wand2 size={22} />, labelKey: 'ux.toggles.classicContext.label', descKey: 'ux.toggles.classicContext.desc' },
    { key: 'disableStickyKeys', icon: <Cpu size={22} />, labelKey: 'ux.toggles.stickyKeys.label', descKey: 'ux.toggles.stickyKeys.desc' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Cpu size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('ux.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {toggles.map((tog, idx) => (
          <motion.div
            key={tog.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="p-8 rounded-2xl bg-surface border border-border"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4 min-w-0">
                <span className="mt-1 shrink-0 text-text-dim">{tog.icon}</span>
                <div className="min-w-0">
                  <p className="text-base font-medium text-text">{t(tog.labelKey)}</p>
                  <p className="text-sm text-text-muted mt-1.5 leading-relaxed">{t(tog.descKey)}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(tog.key, !ux[tog.key] as boolean)}
                className={`relative shrink-0 ml-4 w-14 h-7 rounded-full transition-colors duration-300 ${ux[tog.key] ? 'bg-red-500' : 'bg-border'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md ${ux[tog.key] ? 'translate-x-7' : 'translate-x-0'}`} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
