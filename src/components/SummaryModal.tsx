'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileOutput, Hammer, History, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function SummaryModal() {
  const { state, dispatch } = useApp();
  const { t } = useTranslation();
  const [generating, setGenerating] = useState(false);

  const handleClose = () => dispatch({ type: 'SET_SHOW_SUMMARY', payload: false });

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          createMode: state.isCreateMode,
          preset: state.preset,
          ...state.parsedData,
          general: state.general,
          users: state.users,
          debloat: state.debloat,
          localization: state.localization,
          diskConfig: state.diskConfig,
          windowsEdition: state.windowsEdition,
          networkSecurity: state.networkSecurity,
          systemTweaks: state.systemTweaks,
          softwarePackages: state.softwarePackages,
          advancedNetwork: state.advancedNetwork,
          uxDeepTweaks: state.uxDeepTweaks,
          oemBranding: state.oemBranding,
          customScripts: state.customScripts,
        }),
      });
      if (!res.ok) throw new Error('Generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'autounattend.xml';
      a.click();
      URL.revokeObjectURL(url);
      dispatch({ type: 'ADD_TOAST', payload: { id: `gen-${Date.now()}`, type: 'success', message: t('summary.downloaded') } });
      handleClose();
    } catch {
      dispatch({ type: 'ADD_TOAST', payload: { id: `gen-err-${Date.now()}`, type: 'error', message: t('summary.error') } });
    } finally {
      setGenerating(false);
    }
  };

  const stats = [
    { label: t('summary.stats.bypasses'), value: Object.values(state.general).filter((v) => typeof v === 'boolean' && v).length.toString() },
    { label: t('summary.stats.users'), value: state.users.length.toString() },
    { label: t('summary.stats.debloat'), value: state.debloat.filter((d) => d.enabled).length.toString() },
    { label: t('summary.stats.software'), value: state.softwarePackages.filter((p) => p.enabled).length.toString() },
    { label: t('summary.stats.tweaks'), value: state.systemTweaks.filter((t) => t.enabled).length.toString() },
    { label: t('summary.stats.ux'), value: Object.values(state.uxDeepTweaks).filter(Boolean).length.toString() },
    { label: t('summary.stats.security'), value: Object.values(state.networkSecurity).filter(Boolean).length.toString() },
    { label: t('summary.stats.oem'), value: Object.values(state.oemBranding).filter((v) => typeof v === 'string' && v.length > 0).length.toString() },
    { label: t('summary.stats.scripts'), value: (state.customScripts ? '1' : '0') },
  ];

  const changeLog = state.changeLog;

  return (
    <AnimatePresence>
      {state.showSummary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden bg-zinc-950 border border-zinc-800/50 rounded-2xl shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/30 shrink-0">
              <div className="flex items-center gap-2.5">
                <Hammer size={20} className="text-amber-500" />
                <h2 className="text-lg font-bold text-white">{t('summary.title')}</h2>
              </div>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/30">
                    <p className="text-xl font-bold text-white">{stat.value}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5 leading-tight">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <History size={16} className="text-zinc-400" />
                  <h3 className="text-sm font-semibold text-text">{t('summary.changeLog')}</h3>
                </div>
                {changeLog.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">{t('summary.noChanges')}</p>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1 scrollbar-thin">
                    {changeLog.map((log, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                        <span className={`shrink-0 mt-0.5 w-1.5 h-1.5 rounded-full ${
                          log.type === 'added' ? 'bg-green-500' : log.type === 'removed' ? 'bg-red-500' : log.type === 'toggled' ? 'bg-blue-500' : 'bg-amber-500'
                        }`} />
                        <span><span className="text-zinc-300">{log.label}</span> {log.detail ? `→ ${log.detail}` : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-800/30 shrink-0">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-xl border border-zinc-700/50 text-sm text-zinc-400 hover:text-white transition-all"
              >
                {t('summary.cancel')}
              </button>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-semibold text-sm shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-300 disabled:opacity-50"
              >
                {generating ? <Loader2 size={16} className="animate-spin" /> : <FileOutput size={16} />}
                {generating ? t('summary.generating') : t('summary.generate')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
