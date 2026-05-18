'use client';

import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileCode, Loader2, FilePlus2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function UploadZone() {
  const { dispatch, addToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      dispatch({ type: 'SET_LOADING', payload: true });

      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch('/api/parse', {
          method: 'POST',
          body: formData,
        });

        const json = await res.json();

        if (!res.ok || !json.success) {
          addToast('error', json.error || 'Failed to parse file');
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }

        dispatch({ type: 'SET_PARSED_DATA', payload: json.data });
        addToast('success', `Parsed ${file.name} successfully`);
      } catch {
        addToast('error', 'Network error while uploading file');
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    [dispatch, addToast]
  );

  const onCreateNew = useCallback(() => {
    dispatch({ type: 'SET_CREATE_MODE' });
    addToast('info', 'New answer file created with default settings');
  }, [dispatch, addToast]);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onClick = () => inputRef.current?.click();

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4"
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-10 text-center"
      >
        <h1 className="text-4xl font-bold tracking-tight glow-text">
          Unattend<span className="text-gold">Forge</span>
        </h1>
        <p className="mt-2 text-text-muted text-sm">
          Windows Answer File Editor &amp; Generator
        </p>
      </motion.div>

      <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload existing card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={onClick}
            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 h-full flex flex-col items-center justify-center ${
              isDragging
                ? 'border-accent bg-accent-glow scale-[1.02]'
                : 'border-border bg-surface/50 hover:border-accent/50 hover:bg-surface'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".xml"
              onChange={onInputChange}
              className="hidden"
            />
            <div className="p-4 rounded-full bg-surface-active border border-border mb-4">
              <Upload size={28} className="text-accent" />
            </div>
            <p className="text-base font-medium text-text">
              {isDragging ? 'Drop your file here' : 'Upload &amp; Edit'}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Parse an existing autounattend.xml
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-text-dim">
              <FileCode size={13} />
              <span>.xml format</span>
            </div>
          </div>
        </motion.div>

        {/* Create new card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <button
            onClick={onCreateNew}
            className="w-full h-full rounded-2xl border-2 border-border bg-surface/50 p-8 text-center transition-all duration-300 hover:border-gold/50 hover:bg-surface hover:shadow-lg hover:shadow-gold/5 flex flex-col items-center justify-center"
          >
            <div className="p-4 rounded-full bg-gold/10 border border-gold/20 mb-4">
              <FilePlus2 size={28} className="text-gold" />
            </div>
            <p className="text-base font-medium text-text">
              Create New File
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Start from scratch with defaults
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-text-dim">
              <span>cs-CZ · Keep disks · Admin user</span>
            </div>
          </button>
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 text-xs text-text-dim max-w-md text-center leading-relaxed"
      >
        Drag your <code className="text-accent">autounattend.xml</code> file
        to parse existing settings, or create a new file with sensible defaults
        and configure everything from scratch.
      </motion.p>
    </motion.div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex justify-center">
          <Loader2 size={48} className="text-accent animate-spin" />
        </div>
        <div className="space-y-3">
          <div className="skeleton h-8 w-3/4 mx-auto" />
          <div className="skeleton h-4 w-1/2 mx-auto" />
        </div>
        <div className="skeleton h-48 w-full" />
      </div>
    </div>
  );
}
