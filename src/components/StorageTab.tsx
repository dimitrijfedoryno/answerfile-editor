'use client';

import { motion } from 'framer-motion';
import { HardDrive, Cpu, Database } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function StorageTab() {
  const { state, dispatch, addChange } = useApp();
  const dc = state.diskConfig;

  const setMode = (mode: 'auto' | 'keep') => {
    dispatch({ type: 'SET_DISK_CONFIG', payload: { ...dc, mode } });
    addChange('modified', 'Disk mode', mode === 'auto' ? 'Auto-format entire disk' : 'Keep existing partitions');
  };

  const setFirmware = (firmware: 'UEFI' | 'BIOS') => {
    dispatch({ type: 'SET_DISK_CONFIG', payload: { ...dc, firmware } });
    addChange('modified', 'Firmware type', firmware === 'UEFI' ? 'UEFI (GPT)' : 'BIOS (MBR)');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <HardDrive size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Disk Management &amp; Partitioning</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-surface border border-border"
      >
        <div className="flex items-start gap-3 mb-3">
          <Database size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Disk Configuration Mode</p>
            <p className="text-xs text-text-muted">Choose how the installer handles disk partitioning</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => setMode('auto')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              dc.mode === 'auto' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">Automatic (Wipe Disk)</p>
            <p className="text-xs text-text-muted mt-1">Format the entire disk and create fresh partition layout</p>
          </button>
          <button
            onClick={() => setMode('keep')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              dc.mode === 'keep' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">Keep Existing</p>
            <p className="text-xs text-text-muted mt-1">Preserve current partition structure</p>
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={`p-4 rounded-xl bg-surface border border-border ${dc.mode === 'keep' ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <div className="flex items-start gap-3 mb-3">
          <Cpu size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Firmware / Boot Mode</p>
            <p className="text-xs text-text-muted">Partition scheme depends on your system firmware</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => setFirmware('UEFI')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              dc.firmware === 'UEFI' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">UEFI (GPT)</p>
            <p className="text-xs text-text-muted mt-1">Modern firmware · 3 partitions: EFI (100MB) + MSR (16MB) + OS</p>
          </button>
          <button
            onClick={() => setFirmware('BIOS')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              dc.firmware === 'BIOS' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">BIOS (MBR)</p>
            <p className="text-xs text-text-muted mt-1">Legacy firmware · 2 partitions: System Reserved (100MB) + OS</p>
          </button>
        </div>
      </motion.div>

      {dc.mode === 'auto' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 rounded-xl bg-surface-active border border-border"
        >
          <p className="text-xs font-medium text-text-dim uppercase tracking-wider mb-2">Partition Preview</p>
          <div className="space-y-2">
            {dc.firmware === 'UEFI' ? (
              <>
                <PartitionBar label="EFI System" size="100 MB" fs="FAT32" color="bg-accent" />
                <PartitionBar label="MSR Reserved" size="16 MB" fs="—" color="bg-gold" />
                <PartitionBar label="Windows (OS)" size="Remaining" fs="NTFS" color="bg-success" />
              </>
            ) : (
              <>
                <PartitionBar label="System Reserved" size="100 MB" fs="NTFS" color="bg-accent" active />
                <PartitionBar label="Windows (OS)" size="Remaining" fs="NTFS" color="bg-success" />
              </>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function PartitionBar({ label, size, fs, color, active }: { label: string; size: string; fs: string; color: string; active?: boolean }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg bg-surface border border-border">
      <div className={`w-2 h-10 rounded-full shrink-0 ${color}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text">
          {label}
          {active && <span className="text-xs text-gold ml-2">Active</span>}
        </p>
        <p className="text-xs text-text-muted">
          {size} · {fs}
        </p>
      </div>
    </div>
  );
}
