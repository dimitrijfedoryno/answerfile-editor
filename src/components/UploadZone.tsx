'use client';

import { useCallback, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Hammer, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { parseUnattendXML } from '@/lib/parser';
import { useTranslation } from '@/hooks/useTranslation';

export function UploadZone() {
  const { state, dispatch } = useApp();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleParse = useCallback(async (xml: string, filename: string) => {
    setIsLoading(true);
    setParseError(null);
    try {
      const result = parseUnattendXML(xml);
      dispatch({ type: 'SET_PARSED_DATA', payload: { ...result, filename } });
    } catch {
      setParseError(t('upload.errors.failed'));
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, t]);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.xml')) {
      setParseError(t('upload.errors.invalid'));
      return;
    }
    const text = await file.text();
    handleParse(text, file.name);
  }, [handleParse, t]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) await handleFile(file);
  }, [handleFile]);

  const handleClick = () => fileInputRef.current?.click();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await handleFile(file);
  };

  const handleCreateNew = () => {
    dispatch({ type: 'SET_CREATE_MODE' });
  };

  if (state.isCreateMode || state.parsedData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Hammer size={32} className="text-amber-500" />
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
              {t('upload.title')}
            </h1>
          </div>
          <p className="text-zinc-400 text-sm">{t('upload.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onClick={handleClick}
            className={`relative cursor-pointer p-10 rounded-2xl border-2 border-dashed transition-all duration-300 ${
              isDragOver
                ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]'
                : 'border-zinc-700/50 hover:border-zinc-500 bg-zinc-900/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xml"
              className="hidden"
              onChange={handleFileSelect}
            />
            <div className="flex flex-col items-center text-center">
              <div className={`p-4 rounded-2xl mb-4 transition-all ${
                isDragOver ? 'bg-blue-500/20 scale-110' : 'bg-zinc-800/50'
              }`}>
                <Upload size={36} className={isDragOver ? 'text-blue-400' : 'text-zinc-400'} />
              </div>
              <p className="text-base font-semibold text-white mb-1">{t('upload.dropzone.title')}</p>
              <p className="text-sm text-zinc-400">{t('upload.dropzone.desc')}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 text-xs text-zinc-400 border border-zinc-700/50">
                <FileText size={14} />
                {t('upload.dropzone.format')}
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <div className="p-6 rounded-2xl border border-zinc-800/50 bg-zinc-900/30 space-y-4">
              <div className="text-center">
                <div className="p-3 rounded-xl bg-zinc-800/50 inline-flex mb-3">
                  <Hammer size={28} className="text-amber-500" />
                </div>
                <h3 className="text-base font-semibold text-white">{t('upload.create.title')}</h3>
                <p className="text-sm text-zinc-400 mt-1">{t('upload.create.desc')}</p>
              </div>
              <button
                onClick={handleCreateNew}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-semibold text-sm shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-300"
              >
                {t('upload.create.button')}
              </button>
            </div>
          </motion.div>
        </div>

        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-3 py-4"
            >
              <Loader2 size={20} className="text-blue-400 animate-spin" />
              <span className="text-sm text-zinc-400">{t('upload.loading')}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {parseError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 p-4 rounded-xl bg-red-950/40 border border-red-500/20"
            >
              <AlertCircle size={18} className="text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{parseError}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
