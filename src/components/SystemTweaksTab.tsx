'use client';

import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { TWEAK_DEFS } from '@/lib/parser';
import { useTranslation } from '@/hooks/useTranslation';

export function SystemTweaksTab() {
  const { state, dispatch, addChange } = useApp();
  const { t, localeLabel } = useTranslation();

  const toggleTweak = (id: string) => {
    const item = state.systemTweaks.find((tw) => tw.id === id);
    if (!item) return;
    dispatch({ type: 'TOGGLE_TWEAK', payload: id });
    const def = TWEAK_DEFS.find((d) => d.id === id);
    const name = def ? localeLabel(def.label) : `tweak ${id}`;
    addChange('toggled', name, item.enabled ? 'Disabled' : 'Enabled');
  };

  const totalEnabled = state.systemTweaks.filter((tw) => tw.enabled).length;

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Zap size={24} className="text-accent" />
          <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('tweaks.title')}</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-dim">
            {totalEnabled}/{TWEAK_DEFS.length} {t('tweaks.enabled')}
          </span>
          <button
            onClick={() => dispatch({ type: 'SET_ALL_TWEAKS', payload: true })}
            className="h-10 px-4 rounded-xl bg-accent/10 border border-accent/30 text-xs font-medium text-accent hover:bg-accent/20 transition-all"
          >
            {t('tweaks.selectAll')}
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_ALL_TWEAKS', payload: false })}
            className="h-10 px-4 rounded-xl bg-surface border border-border text-xs font-medium text-text-dim hover:text-text hover:border-zinc-600 transition-all"
          >
            {t('tweaks.deselectAll')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {TWEAK_DEFS.map((def) => {
          const enabled = state.systemTweaks.find((tw) => tw.id === def.id)?.enabled ?? false;
          const displayLabel = localeLabel(def.label);
          return (
            <motion.button
              key={def.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: TWEAK_DEFS.indexOf(def) * 0.04 }}
              onClick={() => toggleTweak(def.id)}
              className={`text-left p-6 rounded-2xl border transition-all ${
                enabled
                  ? 'border-accent/50 bg-accent/5 shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                  : 'border-border bg-surface/50 hover:border-zinc-600'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold ${
                  enabled ? 'bg-accent/20 text-accent' : 'bg-surface-dark text-text-dim'
                }`}>
                  <Zap size={18} />
                </div>
                <div className="min-w-0">
                  <p className={`text-base font-medium ${enabled ? 'text-white' : 'text-text'}`}>
                    {displayLabel}
                  </p>
                  <p className="text-xs text-text-muted mt-2 font-mono truncate">{def.regCommand}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
