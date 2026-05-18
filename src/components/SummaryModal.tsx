'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { FileDown, Loader2, X, ToggleLeft, UserPlus, UserMinus, Edit3, FileOutput } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const CI: Record<string, React.ReactNode> = { modified: <Edit3 size={16} />, added: <UserPlus size={16} />, removed: <UserMinus size={16} />, toggled: <ToggleLeft size={16} /> };
const CC: Record<string, string> = { modified: 'text-accent border-accent/20 bg-accent/5', added: 'text-success border-success/20 bg-success/5', removed: 'text-danger border-danger/20 bg-danger/5', toggled: 'text-gold border-gold/20 bg-gold/5' };

export function SummaryModal() {
  const { state, dispatch, addToast } = useApp();

  const handleExport = async () => {
    dispatch({ type: 'SET_GENERATING', payload: true });
    try {
      const res = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          createMode: state.isCreateMode, preset: state.preset,
          parsedData: state.parsedData, general: state.general, users: state.users,
          debloat: state.debloat, customScripts: state.customScripts,
          localization: state.localization, diskConfig: state.diskConfig,
          windowsEdition: state.windowsEdition, networkSecurity: state.networkSecurity,
          systemTweaks: state.systemTweaks, softwarePackages: state.softwarePackages,
          advancedNetwork: state.advancedNetwork, uxDeepTweaks: state.uxDeepTweaks,
          oemBranding: state.oemBranding,
        }),
      });
      if (!res.ok) { const e = await res.json(); addToast('error', e.error || 'Failed'); dispatch({ type: 'SET_GENERATING', payload: false }); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = state.parsedData?.filename || 'autounattend.xml';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      addToast('success', 'autounattend.xml downloaded successfully');
      dispatch({ type: 'SET_GENERATING', payload: false }); dispatch({ type: 'SET_SHOW_SUMMARY', payload: false });
    } catch { addToast('error', 'Network error'); dispatch({ type: 'SET_GENERATING', payload: false }); }
  };

  const changes = state.changeLog;
  const stats = [
    { label: 'Changes', value: changes.length, color: 'text-accent' },
    { label: 'Removals', value: state.debloat.filter((d) => d.enabled).length, color: 'text-danger' },
    { label: 'Installs', value: state.softwarePackages.filter((p) => p.enabled).length, color: 'text-success' },
    { label: 'Tweaks', value: state.systemTweaks.filter((t) => t.enabled).length, color: 'text-gold' },
    { label: 'Accounts', value: state.users.length, color: 'text-text' },
  ];

  return (
    <AnimatePresence>
      {state.showSummary && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => !state.isGenerating && dispatch({ type: 'SET_SHOW_SUMMARY', payload: false })}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-surface border border-border shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-2"><FileOutput size={20} className="text-accent" /><h2 className="text-lg font-semibold">Export Summary</h2></div>
              <button onClick={() => dispatch({ type: 'SET_SHOW_SUMMARY', payload: false })} className="p-1.5 rounded-lg text-text-dim hover:text-text hover:bg-surface-active transition-all"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4 max-h-[50vh] overflow-y-auto">
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">{stats.map((s) => (<div key={s.label} className="p-2 rounded-xl bg-surface-active border border-border text-center"><p className={`text-lg font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-text-muted">{s.label}</p></div>))}</div>
              {changes.length > 0 && (<div className="space-y-1.5"><p className="text-xs font-medium text-text-dim uppercase tracking-wider">Change Log</p>{changes.map((change, idx) => (<div key={idx} className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-sm ${CC[change.type] || CC.modified}`}><span className="shrink-0">{CI[change.type]}</span><div><p className="font-medium">{change.label}</p><p className="text-xs opacity-70">{change.detail}</p></div></div>))}</div>)}
            </div>
            <div className="p-5 border-t border-border flex gap-3">
              <button onClick={() => dispatch({ type: 'SET_SHOW_SUMMARY', payload: false })} disabled={state.isGenerating} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-text-muted hover:text-text hover:bg-surface-active transition-all disabled:opacity-50">Cancel</button>
              <button onClick={handleExport} disabled={state.isGenerating} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-medium transition-all disabled:opacity-50">
                {state.isGenerating ? <><Loader2 size={18} className="animate-spin" /> Generating...</> : <><FileDown size={18} /> Download</>}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
