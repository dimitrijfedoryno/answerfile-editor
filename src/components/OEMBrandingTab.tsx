'use client';

import { motion } from 'framer-motion';
import { Building2, Globe, Phone, Clock, Image as ImgIcon, Laptop } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function OEMBrandingTab() {
  const { state, dispatch, addChange } = useApp();
  const oem = state.oemBranding;

  const update = (payload: Partial<typeof oem>) => {
    dispatch({ type: 'UPDATE_OEM_BRANDING', payload });
  };

  const set = (key: string, val: string) => {
    update({ [key]: val });
    const labels: Record<string, string> = { manufacturer: 'Manufacturer', model: 'Model', supportURL: 'Support URL', supportHours: 'Support Hours', phone: 'Phone', wallpaperUrl: 'Wallpaper URL' };
    if (val) addChange('modified', labels[key] || key, `Set to "${val}"`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Building2 size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">OEM Information &amp; Branding</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="space-y-1.5 p-4 rounded-xl bg-surface border border-border">
          <label className="flex items-center gap-2 text-xs text-text-dim font-medium"><Building2 size={14} /> Manufacturer</label>
          <input type="text" value={oem.manufacturer} onChange={(e) => set('manufacturer', e.target.value)} placeholder="e.g. Dell Inc." className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }} className="space-y-1.5 p-4 rounded-xl bg-surface border border-border">
          <label className="flex items-center gap-2 text-xs text-text-dim font-medium"><Laptop size={14} /> Model</label>
          <input type="text" value={oem.model} onChange={(e) => set('model', e.target.value)} placeholder="e.g. XPS 15" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} className="space-y-1.5 p-4 rounded-xl bg-surface border border-border">
          <label className="flex items-center gap-2 text-xs text-text-dim font-medium"><Globe size={14} /> Support URL</label>
          <input type="text" value={oem.supportURL} onChange={(e) => set('supportURL', e.target.value)} placeholder="https://support.example.com" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }} className="space-y-1.5 p-4 rounded-xl bg-surface border border-border">
          <label className="flex items-center gap-2 text-xs text-text-dim font-medium"><Clock size={14} /> Support Hours</label>
          <input type="text" value={oem.supportHours} onChange={(e) => set('supportHours', e.target.value)} placeholder="e.g. 24/7" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="space-y-1.5 p-4 rounded-xl bg-surface border border-border">
          <label className="flex items-center gap-2 text-xs text-text-dim font-medium"><Phone size={14} /> Support Phone</label>
          <input type="text" value={oem.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1-800-555-0199" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="p-4 rounded-xl bg-surface border border-border">
        <div className="flex items-start gap-3 mb-3">
          <ImgIcon size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Custom Wallpaper</p>
            <p className="text-xs text-text-muted">URL to a .jpg or .png image — downloaded and set as desktop background on first boot</p>
          </div>
        </div>
        <input type="text" value={oem.wallpaperUrl} onChange={(e) => set('wallpaperUrl', e.target.value)} placeholder="https://example.com/wallpaper.jpg" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
        {oem.wallpaperUrl && (
          <div className="mt-3 p-3 rounded-lg bg-gold/5 border border-gold/20 text-xs text-text-muted">
            <p className="flex items-center gap-1 text-gold"><ImgIcon size={12} /> Wallpaper will be downloaded via PowerShell and set as desktop background</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
