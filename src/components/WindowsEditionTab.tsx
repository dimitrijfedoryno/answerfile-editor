'use client';

import { motion } from 'framer-motion';
import { KeyRound, Monitor, FileKey } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const EDITIONS = ['Home', 'Pro', 'Enterprise', 'Education'];

export function WindowsEditionTab() {
  const { state, dispatch, addChange } = useApp();
  const we = state.windowsEdition;

  const setEdition = (edition: string) => {
    dispatch({ type: 'SET_WINDOWS_EDITION', payload: { ...we, edition } });
    addChange('modified', 'Windows Edition', `Set to ${edition}`);
  };

  const setProductKey = (productKey: string) => {
    dispatch({ type: 'SET_WINDOWS_EDITION', payload: { ...we, productKey } });
  };

  const toggleEULA = () => {
    dispatch({ type: 'SET_WINDOWS_EDITION', payload: { ...we, autoAcceptEULA: !we.autoAcceptEULA } });
    addChange('toggled', 'Auto-accept EULA', we.autoAcceptEULA ? 'Disabled' : 'Enabled');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Monitor size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Windows Edition &amp; License</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-surface border border-border"
      >
        <div className="flex items-start gap-3 mb-4">
          <Monitor size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Windows Edition</p>
            <p className="text-xs text-text-muted">Select the edition to install</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {EDITIONS.map((ed) => (
            <button
              key={ed}
              onClick={() => setEdition(ed)}
              className={`p-3 rounded-xl border-2 text-center transition-all ${
                we.edition === ed ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
              }`}
            >
              <p className="text-sm font-medium text-text">{ed}</p>
              <p className="text-xs text-text-muted mt-0.5">Windows 11</p>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-4 rounded-xl bg-surface border border-border"
      >
        <div className="flex items-start gap-3 mb-3">
          <KeyRound size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Product Key</p>
            <p className="text-xs text-text-muted">Optional: enter a Windows product key</p>
          </div>
        </div>
        <input
          type="text"
          value={we.productKey}
          onChange={(e) => setProductKey(e.target.value)}
          placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
          className="w-full px-4 py-2.5 rounded-lg bg-surface-active border border-border text-text text-sm font-mono focus:outline-none focus:border-accent transition-colors"
        />
        <p className="text-xs text-text-dim mt-1.5">Leave blank to skip product key entry</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border"
      >
        <div className="flex items-start gap-3">
          <FileKey size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Auto-accept EULA</p>
            <p className="text-xs text-text-muted">Automatically accept the license terms during installation</p>
          </div>
        </div>
        <button
          onClick={toggleEULA}
          className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${we.autoAcceptEULA ? 'bg-accent' : 'bg-border'}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-md ${
              we.autoAcceptEULA ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </motion.div>
    </div>
  );
}
