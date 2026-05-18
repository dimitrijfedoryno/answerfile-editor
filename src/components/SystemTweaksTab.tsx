'use client';

import { motion } from 'framer-motion';
import {
  EyeOff, Shield, Eye, FileType, Moon, FolderOpen,
  Zap, Search, Lock, ChevronRight, Monitor,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode }> = {
  privacy: { label: 'Privacy & Telemetry', icon: <Lock size={16} /> },
  ui: { label: 'UI & Explorer', icon: <Monitor size={16} /> },
  performance: { label: 'Performance & System', icon: <Zap size={16} /> },
};

const TWEAK_ICONS: Record<string, React.ReactNode> = {
  'disable-telemetry': <EyeOff size={18} />,
  'disable-ad-id': <EyeOff size={18} />,
  'disable-lock-tips': <ChevronRight size={18} />,
  'disable-bing-search': <Search size={18} />,
  'classic-context-menu': <Monitor size={18} />,
  'show-file-extensions': <FileType size={18} />,
  'show-hidden-files': <Eye size={18} />,
  'hide-widgets': <EyeOff size={18} />,
  'hide-search-chat': <Search size={18} />,
  'disable-hibernate': <Moon size={18} />,
  'enable-long-paths': <FolderOpen size={18} />,
  'disable-sticky-keys': <Shield size={18} />,
  'skip-login-animation': <Zap size={18} />,
};

export function SystemTweaksTab() {
  const { state, dispatch, addChange } = useApp();
  const tweaks = state.systemTweaks;

  const toggleTweak = (id: string) => {
    const t = tweaks.find((tw) => tw.id === id);
    if (t) {
      dispatch({ type: 'TOGGLE_TWEAK', payload: id });
      addChange('toggled', t.label, t.enabled ? 'Disabled' : 'Enabled');
    }
  };

  const toggleCategory = (category: string, enabled: boolean) => {
    const updated = tweaks.map((t) => (t.category === category ? { ...t, enabled } : t));
    dispatch({ type: 'SET_SYSTEM_TWEAKS', payload: updated });
    addChange('toggled', `${CATEGORY_META[category]?.label || category}`, enabled ? 'All enabled' : 'All disabled');
  };

  const categories = [...new Set(tweaks.map((t) => t.category))];

  if (tweaks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-dim">
        <Zap size={48} className="mb-4 opacity-40" />
        <p className="text-lg font-medium">No system tweaks configured</p>
        <p className="text-sm mt-1">Tweaks will be injected into the PowerShell script on export.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Zap size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Advanced System Tweaks</h2>
        <span className="text-xs text-text-dim ml-auto">
          {tweaks.filter((t) => t.enabled).length} active
        </span>
      </div>

      {categories.map((cat) => (
        <motion.div
          key={cat}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-surface border border-border overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-surface-active border-b border-border">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              {CATEGORY_META[cat]?.icon}
              {CATEGORY_META[cat]?.label || cat}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggleCategory(cat, true)}
                className="text-xs px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20 transition-all"
              >
                All
              </button>
              <button
                onClick={() => toggleCategory(cat, false)}
                className="text-xs px-2 py-0.5 rounded bg-surface text-text-dim border border-border hover:text-text transition-all"
              >
                None
              </button>
            </div>
          </div>

          <div className="divide-y divide-border">
            {tweaks
              .filter((t) => t.category === cat)
              .map((tweak) => (
                <div
                  key={tweak.id}
                  onClick={() => toggleTweak(tweak.id)}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all ${
                    tweak.enabled ? 'bg-surface-active/50' : 'opacity-60 hover:opacity-80'
                  }`}
                >
                  <div
                    className={`shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                      tweak.enabled ? 'bg-accent border-accent' : 'bg-transparent border-border'
                    }`}
                  >
                    {tweak.enabled && (
                      <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  <span className="shrink-0 text-text-dim">{TWEAK_ICONS[tweak.id]}</span>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text">{tweak.label}</p>
                    <p className="text-xs text-text-muted">{tweak.description}</p>
                  </div>

                  <span
                    className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                      tweak.enabled
                        ? 'bg-accent/10 text-accent border border-accent/20'
                        : 'bg-surface text-text-dim border border-border'
                    }`}
                  >
                    {tweak.enabled ? 'Active' : 'Off'}
                  </span>
                </div>
              ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
