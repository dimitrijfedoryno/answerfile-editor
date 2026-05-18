'use client';

import { motion } from 'framer-motion';
import { Zap, SkipForward, Menu, Keyboard, Battery } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { UXDeepTweaks } from '@/lib/types';

const POWER_SCHEMES = [
  { value: 'balanced', label: 'Balanced', desc: 'Default balanced power plan' },
  { value: 'high-performance', label: 'High Performance', desc: 'Maximum performance, higher energy use' },
  { value: 'ultimate-performance', label: 'Ultimate Performance', desc: 'For high-end workstations (Server SKUs)' },
] as const;

export function UXDeepTweaksTab() {
  const { state, dispatch, addChange } = useApp();
  const ux = state.uxDeepTweaks;

  const setScheme = (powerScheme: UXDeepTweaks['powerScheme']) => {
    dispatch({ type: 'SET_UX_DEEP_TWEAKS', payload: { ...ux, powerScheme } });
    const name = POWER_SCHEMES.find((p) => p.value === powerScheme)?.label || powerScheme;
    addChange('modified', 'Power Scheme', `Set to ${name}`);
  };

  const toggle = (key: keyof typeof ux, label: string) => {
    dispatch({ type: 'SET_UX_DEEP_TWEAKS', payload: { ...ux, [key]: !ux[key] } });
    addChange('toggled', label, ux[key] ? 'Disabled' : 'Enabled');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Zap size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">UX &amp; Performance Tweaks</h2>
      </div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-surface border border-border">
        <div className="flex items-start gap-3 mb-3">
          <Battery size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Default Power Scheme</p>
            <p className="text-xs text-text-muted">Select the active power plan after installation</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {POWER_SCHEMES.map((s) => (
            <button key={s.value} onClick={() => setScheme(s.value)} className={`p-3 rounded-xl border-2 text-left transition-all ${ux.powerScheme === s.value ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'}`}>
              <p className="text-sm font-medium text-text">{s.label}</p>
              <p className="text-xs text-text-muted mt-0.5">{s.desc}</p>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="space-y-2">
        {[
          { key: 'skipFirstLoginAnimation', icon: <SkipForward size={18} />, label: 'Skip First Login Animation', desc: 'Bypass "Hi / We\'re getting things ready" animation' },
          { key: 'classicContextMenu', icon: <Menu size={18} />, label: 'Classic Context Menu', desc: 'Restore full Windows 10 right-click menu (no "Show more options")' },
          { key: 'disableStickyKeys', icon: <Keyboard size={18} />, label: 'Disable Sticky Keys', desc: 'Prevent Sticky Keys prompt after 5× Shift press' },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border hover:border-accent/30 transition-all">
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 ${ux[item.key as keyof typeof ux] ? 'text-accent' : 'text-text-dim'}`}>{item.icon}</span>
              <div>
                <p className="text-sm font-medium text-text">{item.label}</p>
                <p className="text-xs text-text-muted mt-0.5">{item.desc}</p>
              </div>
            </div>
            <button onClick={() => toggle(item.key as keyof typeof ux, item.label)} className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${ux[item.key as keyof typeof ux] ? 'bg-accent' : 'bg-border'}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-md ${ux[item.key as keyof typeof ux] ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
