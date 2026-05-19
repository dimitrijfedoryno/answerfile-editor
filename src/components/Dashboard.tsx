'use client';

import { useState, useCallback } from 'react';
import { Menu, Hammer, ArrowLeft, FileOutput, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Sidebar } from './Sidebar';
import { LivePreview } from './LivePreview';
import { SummaryModal } from './SummaryModal';
import { GeneralTab } from './GeneralTab';
import { LocalizationTab } from './LocalizationTab';
import { StorageTab } from './StorageTab';
import { WindowsEditionTab } from './WindowsEditionTab';
import { UsersTab } from './UsersTab';
import { SoftwareTab } from './SoftwareTab';
import { DebloatTab } from './DebloatTab';
import { NetworkSecurityTab } from './NetworkSecurityTab';
import { NetworkAdvancedTab } from './NetworkAdvancedTab';
import { SystemTweaksTab } from './SystemTweaksTab';
import { UXDeepTweaksTab } from './UXDeepTweaksTab';
import { OEMBrandingTab } from './OEMBrandingTab';
import { CustomScriptsTab } from './CustomScriptsTab';
import { useTranslation } from '@/hooks/useTranslation';

const TAB_COMPONENTS: Record<string, React.FC> = {
  general: GeneralTab,
  localization: LocalizationTab,
  storage: StorageTab,
  windows: WindowsEditionTab,
  users: UsersTab,
  software: SoftwareTab,
  debloat: DebloatTab,
  network: NetworkSecurityTab,
  'network-adv': NetworkAdvancedTab,
  tweaks: SystemTweaksTab,
  'ux-tweaks': UXDeepTweaksTab,
  branding: OEMBrandingTab,
  custom: CustomScriptsTab,
};

export function Dashboard() {
  const { state, dispatch } = useApp();
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleGenerate = useCallback(() => {
    dispatch({ type: 'SET_SHOW_SUMMARY', payload: true });
  }, [dispatch]);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, [dispatch]);

  const ActiveTabComponent = TAB_COMPONENTS[state.activeTab] || GeneralTab;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Sidebar
        onTogglePreview={() => setPreviewOpen((v) => !v)}
        showPreview={previewOpen}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Mobile top navbar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/30 flex items-center justify-between px-4 z-40 lg:hidden">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          <Menu size={22} />
        </button>
        <div className="flex items-center gap-2">
          <Hammer size={18} className="text-amber-500" />
          <span className="text-sm font-bold bg-gradient-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent">
            UnattendForge
          </span>
        </div>
        <button
          onClick={() => setPreviewOpen((v) => !v)}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
        >
          {previewOpen ? <EyeOff size={22} /> : <Eye size={22} />}
        </button>
      </div>

      {/* Bottom action bar for mobile */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800/30 flex items-center justify-around px-4 z-40 lg:hidden">
        <button
          onClick={handleReset}
          className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-zinc-500 hover:text-zinc-300 transition-all"
        >
          <ArrowLeft size={18} />
          <span className="text-[10px]">{t('dashboard.reset')}</span>
        </button>
        <div className="text-center">
          <p className="text-[10px] text-zinc-600">{t('dashboard.tab')}</p>
          <p className="text-xs text-zinc-400">{t(`sidebar.tabs.${state.activeTab}`)}</p>
        </div>
        <button
          onClick={handleGenerate}
          className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-amber-500 hover:text-amber-400 transition-all"
        >
          <FileOutput size={18} />
          <span className="text-[10px]">{t('dashboard.generate')}</span>
        </button>
      </div>

      {/* Main content */}
      <main className="pt-16 lg:pt-0 pb-24 lg:pb-0 lg:ml-64 p-10 md:p-12 xl:p-16 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ActiveTabComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <LivePreview isOpen={previewOpen} onClose={() => setPreviewOpen(false)} />
      <SummaryModal />
    </div>
  );
}
