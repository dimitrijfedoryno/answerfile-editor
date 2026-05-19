'use client';

import { motion } from 'framer-motion';
import { PackageX } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DEBLOAT_CATALOG } from '@/lib/parser';
import { useTranslation } from '@/hooks/useTranslation';

export function DebloatTab() {
  const { state, dispatch, addChange } = useApp();
  const { t, localeLabel } = useTranslation();

  const toggleDebloat = (itemId: string) => {
    const item = state.debloat.find((d) => d.id === itemId);
    if (!item) return;
    dispatch({ type: 'TOGGLE_DEBLOAT', payload: itemId });
    const catalogItem = DEBLOAT_CATALOG.find((c) => c.id === itemId);
    const name = catalogItem ? localeLabel(catalogItem.displayName) : item.appName;
    addChange('toggled', name, item.enabled ? 'Disabled' : 'Enabled');
  };

  const totalEnabled = state.debloat.filter((d) => d.enabled).length;
  const parsedItems = state.debloat.filter((d) => d.lineIndex !== -1);
  const catalogItems = state.debloat.filter((d) => d.lineIndex === -1);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PackageX size={24} className="text-accent" />
          <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('debloat.title')}</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-dim">
            {totalEnabled}/{state.debloat.length} {t('debloat.selected')}
          </span>
          <button
            onClick={() => dispatch({ type: 'SET_ALL_DEBLOAT', payload: true })}
            className="h-10 px-4 rounded-xl bg-accent/10 border border-accent/30 text-xs font-medium text-accent hover:bg-accent/20 transition-all"
          >
            {t('debloat.selectAll')}
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_ALL_DEBLOAT', payload: false })}
            className="h-10 px-4 rounded-xl bg-surface border border-border text-xs font-medium text-text-dim hover:text-text hover:border-zinc-600 transition-all"
          >
            {t('debloat.deselectAll')}
          </button>
        </div>
      </div>

      {parsedItems.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-text-dim mb-4 uppercase tracking-wider">{t('debloat.parsed')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {parsedItems.map((item) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => toggleDebloat(item.id)}
                className={`text-left p-6 rounded-2xl border transition-all ${
                  item.enabled
                    ? 'border-accent/50 bg-accent/5'
                    : 'border-border bg-surface/50 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold ${
                    item.enabled ? 'bg-accent/20 text-accent' : 'bg-surface-dark text-text-dim'
                  }`}>
                    <PackageX size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-base font-medium truncate ${item.enabled ? 'text-white' : 'text-text'}`}>
                      {item.appName}
                    </p>
                    <p className="text-sm text-text-muted mt-1">{t('debloat.removedVia')}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-sm font-semibold text-text-dim mb-4 uppercase tracking-wider">{t('debloat.catalog')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalogItems.map((item) => {
            const catalogItem = DEBLOAT_CATALOG.find((c) => c.id === item.id);
            const displayName = catalogItem ? localeLabel(catalogItem.displayName) : item.appName;
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => toggleDebloat(item.id)}
                className={`text-left p-6 rounded-2xl border transition-all ${
                  item.enabled
                    ? 'border-accent/50 bg-accent/5'
                    : 'border-border bg-surface/50 hover:border-zinc-600'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold ${
                    item.enabled ? 'bg-accent/20 text-accent' : 'bg-surface-dark text-text-dim'
                  }`}>
                    <PackageX size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-base font-medium truncate ${item.enabled ? 'text-white' : 'text-text'}`}>
                      {displayName}
                    </p>
                    <p className="text-sm text-text-muted mt-1">{t('debloat.removes')} {item.appName}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
