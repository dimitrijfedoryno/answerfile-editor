'use client';

import { motion } from 'framer-motion';
import { Code2, Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function CustomScriptsTab() {
  const { state, dispatch } = useApp();
  const { customScripts } = state;

  const handleChange = (value: string) => {
    dispatch({ type: 'SET_CUSTOM_SCRIPTS', payload: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Code2 size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Custom PowerShell Scripts</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start gap-3 p-3 rounded-xl bg-gold/5 border border-gold/20 text-sm text-gold"
      >
        <Info size={16} className="shrink-0 mt-0.5" />
        <p className="text-text-muted text-xs leading-relaxed">
          Edit the custom script section between{' '}
          <code className="text-accent"># Start here</code> and{' '}
          <code className="text-accent"># End here</code> markers.
          These commands run after the main debloat operations.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative"
      >
        <textarea
          value={customScripts}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full h-[400px] p-4 rounded-xl bg-[#0d0d15] border border-border text-sm font-mono text-text leading-relaxed resize-none focus:outline-none focus:border-accent transition-colors"
          placeholder="# Enter your custom PowerShell commands here..."
          spellCheck={false}
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2 text-xs text-text-dim">
          <span>{customScripts.split('\n').length} lines</span>
          <span>·</span>
          <span>PowerShell</span>
        </div>
      </motion.div>
    </div>
  );
}
