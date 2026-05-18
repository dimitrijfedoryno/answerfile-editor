'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  PackageX,
  Gamepad2,
  Cloud,
  Music,
  Video,
  Globe,
  MessageSquare,
  Bot,
  Monitor,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Xbox: Gamepad2,
  OneDrive: Cloud,
  Teams: MessageSquare,
  Copilot: Bot,
  Edge: Globe,
  Bing: Search,
  Music: Music,
  Video: Video,
  Skype: MessageSquare,
  Phone: Monitor,
  default: PackageX,
};

function getCategoryIcon(appName: string): LucideIcon {
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (appName.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return CATEGORY_ICONS.default;
}

export function DebloatTab() {
  const { state, dispatch, addChange } = useApp();
  const [search, setSearch] = useState('');

  const toggleItem = (id: string) => {
    const item = state.debloat.find((d) => d.id === id);
    if (item) {
      dispatch({ type: 'TOGGLE_DEBLOAT', payload: id });
      addChange(
        'toggled',
        item.displayName,
        item.enabled ? 'Disabled (kept)' : 'Enabled (will remove)'
      );
    }
  };

  const toggleAll = (enabled: boolean) => {
    const updated = state.debloat.map((d) => ({ ...d, enabled }));
    dispatch({ type: 'SET_DEBLOAT', payload: updated });
    addChange(
      'toggled',
      `All apps`,
      enabled ? 'Marked all for removal' : 'Kept all apps'
    );
  };

  const activeCount = useMemo(
    () => state.debloat.filter((d) => d.enabled).length,
    [state.debloat]
  );

  const filtered =
    search.trim() === ''
      ? state.debloat
      : state.debloat.filter(
          (d) =>
            d.displayName.toLowerCase().includes(search.toLowerCase()) ||
            d.appName.toLowerCase().includes(search.toLowerCase())
        );

  if (state.debloat.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-dim">
        <PackageX size={48} className="mb-4 opacity-40" />
        <p className="text-lg font-medium">No removable packages detected</p>
        <p className="text-sm mt-1">
          The PowerShell script does not contain Remove-AppxPackage commands.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <PackageX size={20} className="text-accent" />
          <h2 className="text-lg font-semibold">Bloatware &amp; Services</h2>
          <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/20">
            {activeCount} to remove
          </span>
          <span className="text-xs text-text-dim">
            of {state.debloat.length} detected
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => toggleAll(true)}
            className="px-3 py-1.5 text-xs rounded-lg bg-danger/10 border border-danger/30 text-danger hover:bg-danger/20 transition-all"
          >
            Select All
          </button>
          <button
            onClick={() => toggleAll(false)}
            className="px-3 py-1.5 text-xs rounded-lg bg-surface-active border border-border text-text-muted hover:text-text transition-all"
          >
            Deselect All
          </button>
        </div>
      </div>

      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search apps..."
          className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors"
        />
      </div>

      <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
        {filtered.map((item, idx) => {
          const Icon = getCategoryIcon(item.appName);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.02 }}
              onClick={() => toggleItem(item.id)}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all ${
                item.enabled
                  ? 'bg-surface-active border-accent/30 hover:border-accent/50'
                  : 'bg-surface/50 border-border hover:border-text-dim/30 opacity-70'
              }`}
            >
              <div
                className={`shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                  item.enabled
                    ? 'bg-accent border-accent'
                    : 'bg-transparent border-border'
                }`}
              >
                {item.enabled && (
                  <motion.svg
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-3 h-3 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </motion.svg>
                )}
              </div>

              <span className="shrink-0 w-8 h-8 rounded-lg bg-surface flex items-center justify-center text-text-dim">
                <Icon size={16} />
              </span>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">
                  {item.displayName}
                </p>
                <p className="text-xs text-text-muted truncate">
                  {item.appName}
                </p>
              </div>

              <span
                className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                  item.enabled
                    ? 'bg-danger/10 text-danger border border-danger/20'
                    : 'bg-surface text-text-dim border border-border'
                }`}
              >
                {item.enabled ? 'Remove' : 'Keep'}
              </span>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-text-dim text-sm">
          No apps match your search.
        </div>
      )}
    </div>
  );
}
