'use client';

import { motion } from 'framer-motion';
import { Menu, X, Hammer, FileOutput, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { GeneralTab } from './GeneralTab';
import { UsersTab } from './UsersTab';
import { DebloatTab } from './DebloatTab';
import { CustomScriptsTab } from './CustomScriptsTab';
import { LocalizationTab } from './LocalizationTab';
import { StorageTab } from './StorageTab';
import { WindowsEditionTab } from './WindowsEditionTab';
import { NetworkSecurityTab } from './NetworkSecurityTab';
import { SystemTweaksTab } from './SystemTweaksTab';
import { SoftwareTab } from './SoftwareTab';
import { NetworkAdvancedTab } from './NetworkAdvancedTab';
import { UXDeepTweaksTab } from './UXDeepTweaksTab';
import { OEMBrandingTab } from './OEMBrandingTab';
import { SummaryModal } from './SummaryModal';
import { Sidebar } from './Sidebar';
import { LivePreview } from './LivePreview';

export function Dashboard() {
  const { state, dispatch } = useApp();
  const [showPreview, setShowPreview] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const renderTab = () => {
    switch (state.activeTab) {
      case 'general': return <GeneralTab />;
      case 'localization': return <LocalizationTab />;
      case 'storage': return <StorageTab />;
      case 'windows': return <WindowsEditionTab />;
      case 'users': return <UsersTab />;
      case 'software': return <SoftwareTab />;
      case 'debloat': return <DebloatTab />;
      case 'network': return <NetworkSecurityTab />;
      case 'network-adv': return <NetworkAdvancedTab />;
      case 'tweaks': return <SystemTweaksTab />;
      case 'ux-tweaks': return <UXDeepTweaksTab />;
      case 'branding': return <OEMBrandingTab />;
      case 'custom': return <CustomScriptsTab />;
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Sidebar
        onTogglePreview={() => setShowPreview((v) => !v)}
        showPreview={showPreview}
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)}
      />

      {/* Mobile top navbar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/50 flex items-center justify-between px-4 z-40 lg:hidden">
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
          onClick={() => setIsMobileOpen((v) => !v)}
          className="shrink-0 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all"
        >
          {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Main content area */}
      <main className="flex-1 lg:ml-64 h-screen overflow-y-auto bg-background pt-16 lg:pt-0 pb-24 lg:pb-0">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          <motion.div
            key={state.activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderTab()}
          </motion.div>
        </div>
      </main>

      {/* Mobile bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-zinc-950/90 border-t border-zinc-800 backdrop-blur-md p-4 flex items-center gap-3 z-40 lg:hidden">
        <button
          onClick={() => dispatch({ type: 'RESET' })}
          className="shrink-0 h-12 w-12 flex items-center justify-center rounded-xl border border-zinc-700/50 text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_SHOW_SUMMARY', payload: true })}
          className="flex-1 h-12 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-semibold text-sm shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-300"
        >
          <FileOutput size={20} />
          Generate XML
        </button>
      </div>

      <LivePreview isOpen={showPreview} onClose={() => setShowPreview(false)} />
      <SummaryModal />
    </div>
  );
}
