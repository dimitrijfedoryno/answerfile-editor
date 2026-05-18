'use client';

import {
  Settings2, Users, PackageX, Code2, FileOutput, ArrowLeft, Hammer,
  Globe, HardDrive, Monitor, Shield, Zap, Package, Network, Cpu, Building2,
  Eye, EyeOff, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { TabId } from '@/lib/types';
import { validateState } from '@/lib/validation';

interface SidebarTab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  count?: number;
}

interface SidebarProps {
  onTogglePreview?: () => void;
  showPreview?: boolean;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ onTogglePreview, showPreview, isMobileOpen, onMobileClose }: SidebarProps) {
  const { state, dispatch } = useApp();

  const tabs: SidebarTab[] = [
    { id: 'general', label: 'General', icon: <Settings2 size={18} /> },
    { id: 'localization', label: 'Region & Lang', icon: <Globe size={18} /> },
    { id: 'storage', label: 'Storage', icon: <HardDrive size={18} /> },
    { id: 'windows', label: 'Edition', icon: <Monitor size={18} /> },
    { id: 'users', label: 'Users', icon: <Users size={18} />, count: state.users.length },
    { id: 'software', label: 'Software', icon: <Package size={18} />, count: state.softwarePackages.filter((p) => p.enabled).length },
    { id: 'debloat', label: 'Debloat', icon: <PackageX size={18} />, count: state.debloat.filter((d) => d.enabled).length },
    { id: 'network', label: 'Security', icon: <Shield size={18} /> },
    { id: 'network-adv', label: 'Net Advanced', icon: <Network size={18} /> },
    { id: 'tweaks', label: 'Tweaks', icon: <Zap size={18} />, count: state.systemTweaks.filter((t) => t.enabled).length },
    { id: 'ux-tweaks', label: 'UX Tweaks', icon: <Cpu size={18} /> },
    { id: 'branding', label: 'Branding', icon: <Building2 size={18} /> },
    { id: 'custom', label: 'Scripts', icon: <Code2 size={18} /> },
  ];

  const handleNavClick = (tabId: TabId) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tabId });
    onMobileClose?.();
  };

  const handlePreviewClick = () => {
    onTogglePreview?.();
    onMobileClose?.();
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
    onMobileClose?.();
  };

  const handleGenerate = () => {
    dispatch({ type: 'SET_SHOW_SUMMARY', payload: true });
    onMobileClose?.();
  };

  const msgs = validateState(state);

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5 scrollbar-thin">
      {tabs.map((tab) => {
        const isActive = state.activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => handleNavClick(tab.id)}
            className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
              isActive
                ? 'text-white bg-gradient-to-r from-blue-600/20 to-transparent'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-blue-500/5'
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-amber-500 rounded-r shadow-[0_0_6px_rgba(245,158,11,0.5)]" />
            )}
            <span className={`shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
              {tab.icon}
            </span>
            <span className="truncate">{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-blue-500/20 text-blue-300' : 'bg-zinc-800 text-zinc-400'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const validation = (() => {
    if (!msgs.length) return null;
    return (
      <div className="px-3 py-3 border-t border-zinc-800/30 space-y-1.5">
        {msgs.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start gap-1.5 text-[11px] px-2 py-1.5 rounded-md leading-snug ${
              msg.type === 'error'
                ? 'bg-red-950/40 text-red-400'
                : msg.type === 'warning'
                ? 'bg-amber-950/40 text-amber-400'
                : 'bg-blue-950/40 text-blue-400'
            }`}
          >
            <span className="shrink-0 mt-px font-bold">
              {msg.type === 'error' ? '!' : msg.type === 'warning' ? '·' : 'i'}
            </span>
            <span>{msg.message}</span>
          </div>
        ))}
      </div>
    );
  })();

  const footer = (
    <div className="px-3 py-4 border-t border-zinc-800/30 space-y-2">
      <button
        onClick={handlePreviewClick}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700/50 text-zinc-400 hover:text-white hover:bg-zinc-800/50 text-sm font-medium transition-all"
      >
        {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
        {showPreview ? 'Hide Preview' : 'Live Preview'}
      </button>
      <button
        onClick={handleReset}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700/50 text-zinc-400 hover:text-white hover:bg-zinc-800/50 text-sm font-medium transition-all"
      >
        <ArrowLeft size={16} />
        New / Upload
      </button>
      <button
        onClick={handleGenerate}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-semibold text-sm shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-300"
      >
        <FileOutput size={16} />
        Generate XML
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — hidden on mobile */}
      <aside className="fixed left-0 top-0 w-64 h-screen bg-zinc-950 border-r border-zinc-800/50 flex-col z-50 hidden lg:flex">
        <div className="px-5 py-6 border-b border-zinc-800/30">
          <div className="flex items-center gap-2.5">
            <Hammer size={22} className="text-amber-500" />
            <h1 className="text-xl font-bold tracking-wider bg-gradient-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent">
              UnattendForge
            </h1>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 truncate">
            {state.isCreateMode ? 'New File' : state.parsedData?.filename}
          </p>
        </div>
        {nav}
        {validation}
        {footer}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/60"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 260 }}
              className="w-[85vw] max-w-[320px] h-screen bg-zinc-950 flex flex-col"
            >
              <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-800/30">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Hammer size={20} className="shrink-0 text-amber-500" />
                  <div className="min-w-0">
                    <h1 className="text-lg font-bold tracking-wider bg-gradient-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent truncate">
                      UnattendForge
                    </h1>
                    <p className="text-[11px] text-zinc-500 truncate">
                      {state.isCreateMode ? 'New File' : state.parsedData?.filename}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onMobileClose}
                  className="shrink-0 p-1.5 rounded-lg text-zinc-400 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>
              {nav}
              {validation}
              {footer}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
