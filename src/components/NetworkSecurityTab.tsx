'use client';

import { motion } from 'framer-motion';
import {
  Wifi,
  ShieldOff,
  MonitorSmartphone,
  Radio,
  Shield,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  delay?: number;
}

function ToggleRow({ icon, label, description, checked, onChange, delay = 0 }: ToggleRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border hover:border-accent/30 transition-all"
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 ${checked ? 'text-accent' : 'text-text-dim'}`}>{icon}</span>
        <div>
          <p className="text-sm font-medium text-text">{label}</p>
          <p className="text-xs text-text-muted mt-0.5">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-border'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-md ${
            checked ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </motion.div>
  );
}

export function NetworkSecurityTab() {
  const { state, dispatch, addChange } = useApp();
  const ns = state.networkSecurity;

  const update = (key: string, val: boolean) => {
    dispatch({ type: 'UPDATE_NETWORK_SECURITY', payload: { [key]: val } as unknown as Partial<import('@/lib/types').GeneralNetworkSecurity> });
    const labels: Record<string, string> = {
      disableDefender: 'Disable Defender',
      disableSmartScreen: 'Disable SmartScreen',
      enableRDP: 'Enable RDP',
      enableICMP: 'Enable ICMP/Ping',
    };
    addChange('toggled', labels[key] || key, val ? 'Enabled' : 'Disabled');
  };

  const setNetworkType = (nt: 'Private' | 'Public') => {
    dispatch({ type: 'UPDATE_NETWORK_SECURITY', payload: { networkType: nt } });
    addChange('modified', 'Network profile', nt);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Shield size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Network &amp; Security</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-surface border border-border"
      >
        <div className="flex items-start gap-3 mb-3">
          <Wifi size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">Network Profile</p>
            <p className="text-xs text-text-muted">Default firewall profile for the network</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setNetworkType('Private')}
            className={`p-3 rounded-xl border-2 text-center transition-all ${
              ns.networkType === 'Private' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">Private</p>
            <p className="text-xs text-text-muted mt-0.5">Home / Work network</p>
          </button>
          <button
            onClick={() => setNetworkType('Public')}
            className={`p-3 rounded-xl border-2 text-center transition-all ${
              ns.networkType === 'Public' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'
            }`}
          >
            <p className="text-sm font-medium text-text">Public</p>
            <p className="text-xs text-text-muted mt-0.5">Stricter firewall rules</p>
          </button>
        </div>
      </motion.div>

      <div className="space-y-2">
        <ToggleRow
          icon={<ShieldOff size={18} />}
          label="Disable Windows Defender"
          description="Turn off Microsoft Defender Antivirus permanently"
          checked={ns.disableDefender}
          onChange={(v) => update('disableDefender', v)}
          delay={0.05}
        />
        <ToggleRow
          icon={<ShieldOff size={18} />}
          label="Disable SmartScreen"
          description="Turn off SmartScreen filter for apps and files"
          checked={ns.disableSmartScreen}
          onChange={(v) => update('disableSmartScreen', v)}
          delay={0.1}
        />
        <ToggleRow
          icon={<MonitorSmartphone size={18} />}
          label="Enable Remote Desktop (RDP)"
          description="Allow remote desktop connections to this PC"
          checked={ns.enableRDP}
          onChange={(v) => update('enableRDP', v)}
          delay={0.15}
        />
        <ToggleRow
          icon={<Radio size={18} />}
          label="Allow ICMP / Ping"
          description="Allow inbound ICMP echo requests through the firewall"
          checked={ns.enableICMP}
          onChange={(v) => update('enableICMP', v)}
          delay={0.2}
        />
      </div>
    </div>
  );
}
