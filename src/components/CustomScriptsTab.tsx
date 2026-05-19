'use client';

import { motion } from 'framer-motion';
import { Code2, Terminal, Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function CustomScriptsTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleCustomChange = (value: string) => {
    dispatch({ type: 'SET_CUSTOM_SCRIPTS', payload: value });
    addChange('modified', t('custom.changed'), t('custom.changedDetail'));
  };



  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Code2 size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('custom.title')}</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-2xl bg-surface border border-border"
      >
        <div className="flex items-center gap-3 mb-6">
          <Terminal size={22} className="text-gold" />
          <h3 className="text-lg font-semibold text-text">{t('custom.firstLogon')}</h3>
        </div>
        <textarea
          value={state.customScripts}
          onChange={(e) => handleCustomChange(e.target.value)}
          className="w-full h-56 bg-black/40 border border-border rounded-2xl px-5 py-4 text-base text-text font-mono leading-relaxed placeholder:text-text-dim/20 focus:outline-none focus:border-accent/50 transition-all resize-y"
          placeholder={t('custom.placeholder.firstLogon')}
          spellCheck={false}
        />
        <p className="text-sm text-text-muted mt-3 flex items-center gap-2">
          <Info size={14} className="text-blue-400" />
          {t('custom.info.firstLogon')}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-8 rounded-2xl bg-surface border border-border"
      >
        <div className="flex items-center gap-3 mb-6">
          <Code2 size={22} className="text-accent" />
          <h3 className="text-lg font-semibold text-text">{t('custom.synchronous')}</h3>
        </div>
        <textarea
          value={state.customScripts}
          onChange={(e) => handleCustomChange(e.target.value)}
          className="w-full h-40 bg-black/40 border border-border rounded-2xl px-5 py-4 text-base text-text font-mono leading-relaxed placeholder:text-text-dim/20 focus:outline-none focus:border-accent/50 transition-all resize-y"
          placeholder={t('custom.placeholder.synchronous')}
          spellCheck={false}
        />
        <p className="text-sm text-text-muted mt-3 flex items-center gap-2">
          <Info size={14} className="text-blue-400" />
          {t('custom.info.synchronous')}
        </p>
      </motion.div>
    </div>
  );
}
