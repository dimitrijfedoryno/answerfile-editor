'use client';

import { motion } from 'framer-motion';
import { Package, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SOFTWARE_CATALOG } from '@/lib/parser';
import { useTranslation } from '@/hooks/useTranslation';

export function SoftwareTab() {
  const { state, dispatch, addChange } = useApp();
  const { t, localeLabel } = useTranslation();

  const togglePackage = (id: string) => {
    const pkg = state.softwarePackages.find((p) => p.id === id);
    if (!pkg) return;
    dispatch({ type: 'TOGGLE_SOFTWARE', payload: id });
    const catalogItem = SOFTWARE_CATALOG.find((c) => c.id === id);
    const name = catalogItem ? localeLabel(catalogItem.name) : pkg.wingetId;
    addChange('toggled', name, pkg.enabled ? 'Disabled' : 'Enabled');
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package size={24} className="text-accent" />
          <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('software.title')}</h2>
        </div>
        <span className="text-sm text-text-dim">
          {state.softwarePackages.filter((p) => p.enabled).length}/{SOFTWARE_CATALOG.length} {t('software.selected')}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" />
          <input
            type="text"
            className="w-full bg-surface-dark border border-border rounded-xl pl-12 pr-5 h-12 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all"
            placeholder={t('software.search')}
          />
        </div>
        <button
          onClick={() => dispatch({ type: 'SET_ALL_SOFTWARE', payload: true })}
          className="h-12 px-5 rounded-xl bg-accent/10 border border-accent/30 text-sm font-medium text-accent hover:bg-accent/20 transition-all"
        >
          {t('software.selectAll')}
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_ALL_SOFTWARE', payload: false })}
          className="h-12 px-5 rounded-xl bg-surface border border-border text-sm font-medium text-text-dim hover:text-text hover:border-zinc-600 transition-all"
        >
          {t('software.deselectAll')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SOFTWARE_CATALOG.map((pkg) => {
          const enabled = state.softwarePackages.find((p) => p.id === pkg.id)?.enabled ?? false;
          const displayName = localeLabel(pkg.name);
          const displayDesc = localeLabel(pkg.description);
          return (
            <motion.button
              key={pkg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: SOFTWARE_CATALOG.indexOf(pkg) * 0.03 }}
              onClick={() => togglePackage(pkg.id)}
              className={`relative text-left p-6 rounded-2xl border transition-all ${
                enabled
                  ? 'border-accent/50 bg-accent/5 shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                  : 'border-border bg-surface/50 hover:border-zinc-600'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold ${
                  enabled ? 'bg-accent/20 text-accent' : 'bg-surface-dark text-text-dim'
                }`}>
                  <Package size={18} />
                </div>
                <div className="min-w-0">
                  <p className={`text-base font-medium truncate ${enabled ? 'text-white' : 'text-text'}`}>
                    {displayName}
                  </p>
                  <p className="text-sm text-text-muted mt-1 line-clamp-2 leading-relaxed">{displayDesc}</p>
                  <p className="text-xs text-text-dim/50 mt-2 font-mono truncate">{pkg.wingetId}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
