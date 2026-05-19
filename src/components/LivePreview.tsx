'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Eye, Code2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { generateBlankUnattend } from '@/lib/reconstructor';
import { useTranslation } from '@/hooks/useTranslation';

interface LivePreviewProps {
  isOpen: boolean;
  onClose: () => void;
}

function highlightXml(xml: string): React.ReactNode[] {
  const lines = xml.split('\n');
  return lines.map((line, i) => {
    const formatted = line
      .replace(/(&lt;\/?)(\w+)([^&]*?)(\/?&gt;)/g, (_, open, tag, attrs, close) => {
        const highlightedAttrs = attrs.replace(
          /(\w+)(=)(&quot;|')(.*?)(&quot;|')/g,
          '<span class="text-amber-400">$1</span><span class="text-zinc-500">=</span><span class="text-green-400">$3$4$5</span>'
        );
        return `<span class="text-blue-400">${open}${tag}</span>${highlightedAttrs}<span class="text-blue-400">${close}</span>`;
      })
      .replace(/(&lt;!\[CDATA\[)/g, '<span class="text-purple-400">$1</span>')
      .replace(/(\]\]&gt;)/g, '<span class="text-purple-400">$1</span>')
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="text-zinc-600 italic">$1</span>');
    return (
      <span key={i} className="block whitespace-pre-wrap">
        <span className="text-zinc-700 select-none mr-4 text-xs w-8 inline-block text-right">{(i + 1).toString().padStart(3, ' ')}</span>
        <span dangerouslySetInnerHTML={{ __html: formatted }} />
      </span>
    );
  });
}

export function LivePreview({ isOpen, onClose }: LivePreviewProps) {
  const { state } = useApp();
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  let xml = '';
  if (isOpen) {
    try {
      xml = generateBlankUnattend(
        state.general, state.users, state.debloat, state.customScripts,
        state.localization, state.diskConfig, state.windowsEdition,
        state.networkSecurity, state.systemTweaks, state.softwarePackages,
        state.advancedNetwork, state.uxDeepTweaks, state.oemBranding,
        state.preset,
      );
    } catch {
      xml = '<!-- Error generating XML preview -->';
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const charCount = xml.length;
  const lineCount = xml.split('\n').length;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex justify-end"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40"
          onClick={onClose}
        />
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 260 }}
          className="relative w-screen sm:w-96 h-full bg-zinc-950 border-l border-zinc-800/50 flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/30 shrink-0">
            <div className="flex items-center gap-2">
              <Eye size={16} className="text-blue-400" />
              <h3 className="text-sm font-semibold text-text">{t('preview.title')}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4 scrollbar-thin">
            <pre className="text-xs leading-relaxed font-mono text-zinc-300 whitespace-pre-wrap break-all">
              {highlightXml(xml)}
            </pre>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-800/30 text-xs text-zinc-500 shrink-0">
            <span className="flex items-center gap-1.5">
              <Code2 size={12} />
              {t('preview.chars', { count: String(charCount) })}
            </span>
            <span>
              {t('preview.lines', { count: String(lineCount) })}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-all"
            >
              {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
              {copied ? t('preview.copied') : t('preview.copy')}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
