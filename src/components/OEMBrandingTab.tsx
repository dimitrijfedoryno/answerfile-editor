'use client';

import { motion } from 'framer-motion';
import { Building2, Globe, Monitor, Phone, CircleHelp, Image } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function OEMBrandingTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleChange = (field: string, value: string) => {
    dispatch({ type: 'UPDATE_OEM_BRANDING', payload: { [field]: value } });
    addChange('modified', t(`branding.fields.${field}`), value);
  };

  const fields: { key: string; icon: React.ReactNode; labelKey: string; placeholderKey: string }[] = [
    { key: 'manufacturer', icon: <Building2 size={18} />, labelKey: 'branding.fields.manufacturer', placeholderKey: 'branding.placeholder.manufacturer' },
    { key: 'model', icon: <Monitor size={18} />, labelKey: 'branding.fields.model', placeholderKey: 'branding.placeholder.model' },
    { key: 'supportURL', icon: <Globe size={18} />, labelKey: 'branding.fields.supportUrl', placeholderKey: 'branding.placeholder.supportUrl' },
    { key: 'phone', icon: <Phone size={18} />, labelKey: 'branding.fields.supportPhone', placeholderKey: 'branding.placeholder.supportPhone' },
    { key: 'supportHours', icon: <CircleHelp size={18} />, labelKey: 'branding.fields.supportHours', placeholderKey: 'branding.placeholder.supportHours' },
    { key: 'wallpaperUrl', icon: <Image size={18} />, labelKey: 'branding.fields.logoPath', placeholderKey: 'branding.placeholder.logoPath' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Building2 size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('branding.title')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {fields.map((field, idx) => (
          <motion.div
            key={field.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="p-8 rounded-2xl bg-surface border border-border"
          >
            <label className="text-sm font-medium text-text-dim mb-3 flex items-center gap-2">
              {field.icon}
              {t(field.labelKey)}
            </label>
            <input
              type="text"
              value={(state.oemBranding as unknown as Record<string, string>)[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="w-full bg-surface-dark border border-border rounded-xl px-4 h-12 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all"
              placeholder={t(field.placeholderKey)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
