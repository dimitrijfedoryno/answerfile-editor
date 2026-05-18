'use client';

import { useMemo, useState } from 'react';
import { Search, Package, Globe, Code2, Gamepad2, Headphones, Wrench, MessageSquare } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const CATEGORIES: Record<string, { label: string; icon: React.ReactNode }> = {
  browsers: { label: 'Browsers', icon: <Globe size={16} /> },
  development: { label: 'Development', icon: <Code2 size={16} /> },
  games: { label: 'Gaming', icon: <Gamepad2 size={16} /> },
  multimedia: { label: 'Multimedia', icon: <Headphones size={16} /> },
  utilities: { label: 'Utilities', icon: <Wrench size={16} /> },
  communication: { label: 'Communication', icon: <MessageSquare size={16} /> },
};

export function SoftwareTab() {
  const { state, dispatch, addChange } = useApp();
  const [search, setSearch] = useState('');

  const toggle = (id: string) => {
    const pkg = state.softwarePackages.find((p) => p.id === id);
    if (pkg) {
      dispatch({ type: 'TOGGLE_SOFTWARE', payload: id });
      addChange('toggled', pkg.name, pkg.enabled ? 'Removed from install list' : 'Added to install list');
    }
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return state.softwarePackages;
    const q = search.toLowerCase();
    return state.softwarePackages.filter((p) => p.name.toLowerCase().includes(q) || p.wingetId.toLowerCase().includes(q));
  }, [state.softwarePackages, search]);

  const categories = [...new Set(filtered.map((p) => p.category))];

  if (state.softwarePackages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-dim">
        <Package size={48} className="mb-4 opacity-40" />
        <p className="text-lg font-medium">Software catalog ready</p>
        <p className="text-sm mt-1">Select apps to install automatically via winget after Windows setup.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Package size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Automatic Software Installation</h2>
        <span className="text-xs text-text-dim ml-auto">{state.softwarePackages.filter((p) => p.enabled).length} selected</span>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search apps..." className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent transition-colors" />
      </div>

      {categories.map((cat) => (
        <div key={cat} className="rounded-xl bg-surface border border-border overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-surface-active border-b border-border text-sm font-medium text-text">
            {CATEGORIES[cat]?.icon}
            {CATEGORIES[cat]?.label || cat}
          </div>
          <div className="divide-y divide-border max-h-64 overflow-y-auto">
            {filtered.filter((p) => p.category === cat).map((pkg) => (
              <div key={pkg.id} onClick={() => toggle(pkg.id)} className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all ${pkg.enabled ? 'bg-surface-active/50' : 'opacity-60 hover:opacity-80'}`}>
                <div className={`shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${pkg.enabled ? 'bg-accent border-accent' : 'bg-transparent border-border'}`}>
                  {pkg.enabled && <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}><polyline points="20 6 9 17 4 12" /></svg>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text">{pkg.name}</p>
                  <p className="text-xs text-text-muted">{pkg.description}</p>
                </div>
                <code className="text-xs text-accent hidden sm:block">{pkg.wingetId}</code>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
