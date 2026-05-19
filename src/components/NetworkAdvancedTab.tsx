'use client';

import { motion } from 'framer-motion';
import { Network } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useTranslation } from '@/hooks/useTranslation';

export function NetworkAdvancedTab() {
  const { state, dispatch, addChange } = useApp();
  const { t } = useTranslation();

  const handleChange = (field: string, value: string) => {
    dispatch({ type: 'UPDATE_ADVANCED_NETWORK', payload: { [field]: value } });
    addChange('modified', t(`network.fields.${field}`), value);
  };

  const fields: { key: string; labelKey: string; placeholderKey: string }[] = [
    { key: 'staticIP', labelKey: 'network.fields.ipAddress', placeholderKey: 'network.placeholder.ip' },
    { key: 'subnetMask', labelKey: 'network.fields.subnetMask', placeholderKey: 'network.placeholder.mask' },
    { key: 'defaultGateway', labelKey: 'network.fields.defaultGateway', placeholderKey: 'network.placeholder.gateway' },
    { key: 'customDNS', labelKey: 'network.fields.preferredDNS', placeholderKey: 'network.placeholder.dns1' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3">
        <Network size={24} className="text-accent" />
        <h2 className="text-xl md:text-2xl font-semibold tracking-wide">{t('network.title')}</h2>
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
            <label className="text-sm font-medium text-text-dim mb-3 block">{t(field.labelKey)}</label>
            <input
              type="text"
              value={(state.advancedNetwork as unknown as Record<string, string>)[field.key] || ''}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="w-full bg-surface-dark border border-border rounded-xl px-4 h-12 text-base text-text placeholder:text-text-dim/30 focus:outline-none focus:border-accent/50 transition-all font-mono"
              placeholder={t(field.placeholderKey)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
