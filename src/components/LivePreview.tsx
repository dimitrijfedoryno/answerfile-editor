'use client';

import { useMemo, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { reconstructXML, generateBlankUnattend } from '@/lib/reconstructor';

function generateXML(state: ReturnType<typeof useApp>['state']): string {
  if (!state.parsedData && !state.isCreateMode) return '';
  if (state.isCreateMode) {
    return generateBlankUnattend(
      state.general, state.users, state.debloat, state.customScripts,
      state.localization, state.diskConfig, state.windowsEdition,
      state.networkSecurity, state.systemTweaks, state.softwarePackages,
      state.advancedNetwork, state.uxDeepTweaks, state.oemBranding,
      state.preset,
    );
  }
  return reconstructXML(
    state.parsedData!, state.general, state.users, state.debloat,
    state.customScripts, state.localization, state.diskConfig,
    state.windowsEdition, state.networkSecurity, state.systemTweaks,
    state.softwarePackages, state.advancedNetwork, state.uxDeepTweaks,
    state.oemBranding, state.preset,
  );
}

function highlightXML(xml: string): string {
  const s = xml
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return s
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="text-zinc-500">$1</span>')
    .replace(/(&lt;!\[CDATA\[)/g, '<span class="text-purple-400">$1</span>')
    .replace(/(\]\]&gt;)/g, '<span class="text-purple-400">$1</span>')
    .replace(/(&lt;\/?)([\w:-]+)/g, '$1<span class="text-blue-400">$2</span>')
    .replace(/([\w:-]+)(=)(&quot;)/g, '<span class="text-amber-400">$1</span>$2$3')
    .replace(/(&quot;)([^&]*?)(&quot;)/g, '<span class="text-green-400">$1$2$3</span>');
}

interface LivePreviewProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LivePreview({ isOpen, onClose }: LivePreviewProps) {
  const { state, addToast } = useApp();
  const [copied, setCopied] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const xml = useMemo(() => generateXML(state), [
    state.isCreateMode, state.parsedData, state.general, state.users,
    state.debloat, state.customScripts, state.localization, state.diskConfig,
    state.windowsEdition, state.networkSecurity, state.systemTweaks,
    state.softwarePackages, state.advancedNetwork, state.uxDeepTweaks,
    state.oemBranding, state.preset,
  ]);

  const highlighted = useMemo(() => highlightXML(xml), [xml]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(xml).then(() => {
      setCopied(true);
      addToast('success', 'XML copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    });
  }, [xml, addToast]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: 400 }}
          animate={{ x: 0 }}
          exit={{ x: 400 }}
          transition={{ type: 'spring', damping: 25, stiffness: 260 }}
          className="fixed right-0 top-0 w-screen sm:w-96 h-screen bg-zinc-950/95 backdrop-blur sm:border-l border-zinc-800/50 flex flex-col z-50 shadow-[-4px_0_24px_rgba(0,0,0,0.4)]"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/30 shrink-0">
            <h2 className="text-sm font-semibold text-zinc-200">XML Preview</h2>
            <div className="flex items-center gap-1">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all"
                title="Copy to clipboard"
              >
                {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all"
                title="Close preview"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            <pre
              className="text-xs leading-relaxed font-mono text-zinc-300 whitespace-pre-wrap break-all"
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          </div>

          <div className="px-4 py-2 border-t border-zinc-800/30 text-[11px] text-zinc-500 shrink-0">
            ~{xml.length.toLocaleString()} chars
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
