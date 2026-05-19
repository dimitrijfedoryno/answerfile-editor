'use client';

import { motion } from 'framer-motion';
import { Shield, ShieldCheck, ShieldX } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function NetworkSecurityTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleToggle = (field: string, checked: boolean) => {
    dispatch({ type: 'UPDATE_NETWORK_SECURITY', payload: { [field]: checked } });
    addChange('modified', t(`security.${field}`), checked ? t('common.enabled') : t('common.disabled'));
  };

  const toggles: { key: keyof typeof state.networkSecurity; icon: React.ReactNode; labelKey: string; descKey: string }[] = [
    { key: 'disableDefender', icon: <ShieldX size={18} />, labelKey: 'security.toggles.disableDefender.label', descKey: 'security.toggles.disableDefender.desc' },
    { key: 'disableSmartScreen', icon: <ShieldCheck size={18} />, labelKey: 'security.toggles.disableSmartScreen.label', descKey: 'security.toggles.disableSmartScreen.desc' },
    { key: 'enableRDP', icon: <Shield size={18} />, labelKey: 'security.toggles.enableRDP.label', descKey: 'security.toggles.enableRDP.desc' },
    { key: 'enableICMP', icon: <Shield size={18} />, labelKey: 'security.toggles.enableICMP.label', descKey: 'security.toggles.enableICMP.desc' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Shield size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('security.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {toggles.map((tog) => (
          <motion.div
            key={tog.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-2xl bg-surface border border-border"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4">
                <span className={`mt-1 ${state.networkSecurity[tog.key] ? 'text-gold' : 'text-text-dim'}`}>{tog.icon}</span>
                <div>
                  <p className="text-base font-medium text-text">{t(tog.labelKey)}</p>
                  <p className="text-sm text-text-muted mt-1.5 leading-relaxed">{t(tog.descKey)}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(tog.key, !state.networkSecurity[tog.key])}
                className={`relative shrink-0 w-14 h-7 rounded-full transition-colors duration-300 ${state.networkSecurity[tog.key] ? 'bg-red-500' : 'bg-border'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md ${state.networkSecurity[tog.key] ? 'translate-x-7' : 'translate-x-0'}`} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
