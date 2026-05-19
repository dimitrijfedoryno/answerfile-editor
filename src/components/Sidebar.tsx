'use client';

import {
  Settings2, Users, PackageX, Code2, FileOutput, ArrowLeft, Hammer,
  Globe, HardDrive, Monitor, Shield, Zap, Package, Network, Cpu, Building2,
  Eye, EyeOff, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { TabId, Language } from '@/lib/types';
import { validateState } from '@/lib/validation';
import { useTranslation } from '@/hooks/useTranslation';

interface SidebarTab {
  id: TabId;
  labelKey: string;
  icon: React.ReactNode;
  count?: number;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'cs', label: 'CZ' },
  { code: 'de', label: 'DE' },
];

interface SidebarProps {
  onTogglePreview?: () => void;
  showPreview?: boolean;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ onTogglePreview, showPreview, isMobileOpen, onMobileClose }: SidebarProps) {
  const { state, dispatch } = useApp();
  const { t, lang } = useTranslation();

  const tabs: SidebarTab[] = [
    { id: 'general', labelKey: 'sidebar.tabs.general', icon: <Settings2 size={18} /> },
    { id: 'localization', labelKey: 'sidebar.tabs.localization', icon: <Globe size={18} /> },
    { id: 'storage', labelKey: 'sidebar.tabs.storage', icon: <HardDrive size={18} /> },
    { id: 'windows', labelKey: 'sidebar.tabs.windows', icon: <Monitor size={18} /> },
    { id: 'users', labelKey: 'sidebar.tabs.users', icon: <Users size={18} />, count: state.users.length },
    { id: 'software', labelKey: 'sidebar.tabs.software', icon: <Package size={18} />, count: state.softwarePackages.filter((p) => p.enabled).length },
    { id: 'debloat', labelKey: 'sidebar.tabs.debloat', icon: <PackageX size={18} />, count: state.debloat.filter((d) => d.enabled).length },
    { id: 'network', labelKey: 'sidebar.tabs.network', icon: <Shield size={18} /> },
    { id: 'network-adv', labelKey: 'sidebar.tabs.network-adv', icon: <Network size={18} /> },
    { id: 'tweaks', labelKey: 'sidebar.tabs.tweaks', icon: <Zap size={18} />, count: state.systemTweaks.filter((t) => t.enabled).length },
    { id: 'ux-tweaks', labelKey: 'sidebar.tabs.ux-tweaks', icon: <Cpu size={18} /> },
    { id: 'branding', labelKey: 'sidebar.tabs.branding', icon: <Building2 size={18} /> },
    { id: 'custom', labelKey: 'sidebar.tabs.custom', icon: <Code2 size={18} /> },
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

  const msgs = validateState(state, lang);

  const langSwitcher = (
    <div className="flex items-center justify-center gap-1 px-3 py-2 border-t border-zinc-800/30">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          onClick={() => dispatch({ type: 'SET_LANGUAGE', payload: l.code })}
          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
            lang === l.code
              ? 'text-blue-400 bg-blue-500/10 border border-blue-500/30 shadow-[0_0_8px_rgba(59,130,246,0.2)]'
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30 border border-transparent'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );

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
            <span className="truncate">{t(tab.labelKey)}</span>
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
        {showPreview ? t('sidebar.footer.hidePreview') : t('sidebar.footer.livePreview')}
      </button>
      <button
        onClick={handleReset}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-700/50 text-zinc-400 hover:text-white hover:bg-zinc-800/50 text-sm font-medium transition-all"
      >
        <ArrowLeft size={16} />
        {t('sidebar.footer.newUpload')}
      </button>
      <button
        onClick={handleGenerate}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-semibold text-sm shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-300"
      >
        <FileOutput size={16} />
        {t('sidebar.footer.generate')}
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
            {state.isCreateMode ? t('sidebar.filename') : state.parsedData?.filename}
          </p>
        </div>
        {nav}
        {validation}
        {langSwitcher}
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
                      {state.isCreateMode ? t('sidebar.filename') : state.parsedData?.filename}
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
              {langSwitcher}
              {footer}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
