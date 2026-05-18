'use client';

import { motion } from 'framer-motion';
import { Network, Globe, Shield, Server, XCircle, FileX } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const DNS_PRESETS = [
  { label: 'Cloudflare', servers: ['1.1.1.1', '1.0.0.1'] },
  { label: 'Google', servers: ['8.8.8.8', '8.8.4.4'] },
  { label: 'Quad9', servers: ['9.9.9.9', '149.112.112.112'] },
  { label: 'OpenDNS', servers: ['208.67.222.222', '208.67.220.220'] },
];

export function NetworkAdvancedTab() {
  const { state, dispatch, addChange } = useApp();
  const an = state.advancedNetwork;

  const update = (payload: Partial<typeof an>) => {
    dispatch({ type: 'UPDATE_ADVANCED_NETWORK', payload });
  };

  const setIPMode = (mode: 'dhcp' | 'static') => {
    update({ ipMode: mode });
    addChange('modified', 'IP Mode', mode === 'static' ? 'Static IP' : 'DHCP');
  };

  const toggleDNS = (servers: string[]) => {
    const current = JSON.stringify(an.dnsPresets);
    const next = JSON.stringify(servers);
    if (current === next) {
      update({ dnsPresets: [] });
      addChange('modified', 'DNS', 'Cleared DNS presets');
    } else {
      update({ dnsPresets: servers });
      addChange('modified', 'DNS', `Set to ${servers[0]}`);
    }
  };

  const toggleBool = (key: keyof typeof an, label: string) => {
    update({ [key]: !an[key] });
    addChange('toggled', label, an[key] ? 'Disabled' : 'Enabled');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Network size={20} className="text-accent" />
        <h2 className="text-lg font-semibold">Advanced Network Options</h2>
      </div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-surface border border-border">
        <div className="flex items-start gap-3 mb-3">
          <Server size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">IP Configuration</p>
            <p className="text-xs text-text-muted">DHCP or static addressing</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={() => setIPMode('dhcp')} className={`p-3 rounded-xl border-2 text-center transition-all ${an.ipMode === 'dhcp' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'}`}>
            <p className="text-sm font-medium text-text">DHCP</p>
            <p className="text-xs text-text-muted mt-0.5">Automatic</p>
          </button>
          <button onClick={() => setIPMode('static')} className={`p-3 rounded-xl border-2 text-center transition-all ${an.ipMode === 'static' ? 'border-accent bg-accent-glow' : 'border-border bg-surface-active hover:border-accent/30'}`}>
            <p className="text-sm font-medium text-text">Static</p>
            <p className="text-xs text-text-muted mt-0.5">Manual IP</p>
          </button>
        </div>
        {an.ipMode === 'static' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div><label className="text-xs text-text-dim">IP Address</label><input type="text" value={an.staticIP} onChange={(e) => update({ staticIP: e.target.value })} placeholder="192.168.1.100" className="w-full mt-1 px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" /></div>
            <div><label className="text-xs text-text-dim">Subnet Mask</label><input type="text" value={an.subnetMask} onChange={(e) => update({ subnetMask: e.target.value })} placeholder="255.255.255.0" className="w-full mt-1 px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" /></div>
            <div><label className="text-xs text-text-dim">Gateway</label><input type="text" value={an.defaultGateway} onChange={(e) => update({ defaultGateway: e.target.value })} placeholder="192.168.1.1" className="w-full mt-1 px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" /></div>
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="p-4 rounded-xl bg-surface border border-border">
        <div className="flex items-start gap-3 mb-3">
          <Globe size={18} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text">DNS Servers</p>
            <p className="text-xs text-text-muted">Select one or enter custom DNS</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {DNS_PRESETS.map((p) => (
            <button key={p.label} onClick={() => toggleDNS(p.servers)} className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${JSON.stringify(an.dnsPresets) === JSON.stringify(p.servers) ? 'bg-accent/10 border-accent text-accent' : 'bg-surface-active border-border text-text-muted hover:text-text'}`}>
              {p.label}: {p.servers[0]}
            </button>
          ))}
        </div>
        <input type="text" value={an.customDNS} onChange={(e) => update({ customDNS: e.target.value })} placeholder="Custom DNS (e.g., 1.1.1.1, 8.8.8.8)" className="w-full px-3 py-2 rounded-lg bg-surface-active border border-border text-text text-sm focus:outline-none focus:border-accent" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-2">
        {[
          { key: 'disableNetBIOS', icon: <XCircle size={18} />, label: 'Disable NetBIOS over TCP/IP', desc: 'Disable legacy NetBIOS protocol (recommended for security)' },
          { key: 'disableIPv6', icon: <Shield size={18} />, label: 'Disable IPv6', desc: 'Completely disable IPv6 stack if not needed' },
          { key: 'disableSMBv1', icon: <FileX size={18} />, label: 'Disable SMBv1 Protocol', desc: 'Remove legacy SMBv1 (EternalBlue vulnerability)' },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border hover:border-accent/30 transition-all">
            <div className="flex items-start gap-3">
              <span className={`mt-0.5 ${an[item.key as keyof typeof an] ? 'text-accent' : 'text-text-dim'}`}>{item.icon}</span>
              <div>
                <p className="text-sm font-medium text-text">{item.label}</p>
                <p className="text-xs text-text-muted mt-0.5">{item.desc}</p>
              </div>
            </div>
            <button onClick={() => toggleBool(item.key as keyof typeof an, item.label)} className={`relative shrink-0 w-12 h-6 rounded-full transition-colors ${an[item.key as keyof typeof an] ? 'bg-accent' : 'bg-border'}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-md ${an[item.key as keyof typeof an] ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
