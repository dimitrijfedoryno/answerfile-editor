'use client';

import { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import {
  ParsedData, UserAccount, DebloatItem, GeneralSettings, LocalizationSettings,
  DiskConfig, WindowsEdition, GeneralNetworkSecurity, SystemTweak,
  SoftwarePackage, AdvancedNetwork, UXDeepTweaks, OEMBranding,
  ChangeLog, ToastMessage, TabId, PresetMode, Language,
} from '@/lib/types';
import { getDefaultSystemTweaks, getDefaultDebloatItems, getDefaultSoftwarePackages } from '@/lib/parser';

function detectLanguage(): Language {
  return 'en';
}

interface AppState {
  parsedData: ParsedData | null;
  isCreateMode: boolean;
  language: Language;
  preset: PresetMode;
  general: GeneralSettings;
  users: UserAccount[];
  debloat: DebloatItem[];
  localization: LocalizationSettings;
  diskConfig: DiskConfig;
  windowsEdition: WindowsEdition;
  networkSecurity: GeneralNetworkSecurity;
  systemTweaks: SystemTweak[];
  softwarePackages: SoftwarePackage[];
  advancedNetwork: AdvancedNetwork;
  uxDeepTweaks: UXDeepTweaks;
  oemBranding: OEMBranding;
  customScripts: string;
  activeTab: TabId;
  isLoading: boolean;
  isGenerating: boolean;
  changeLog: ChangeLog[];
  toasts: ToastMessage[];
  showSummary: boolean;
}

type Action =
  | { type: 'SET_PARSED_DATA'; payload: ParsedData }
  | { type: 'SET_GENERAL'; payload: GeneralSettings }
  | { type: 'UPDATE_GENERAL'; payload: Partial<GeneralSettings> }
  | { type: 'SET_USERS'; payload: UserAccount[] }
  | { type: 'SET_DEBLOAT'; payload: DebloatItem[] }
  | { type: 'TOGGLE_DEBLOAT'; payload: string }
  | { type: 'SET_ALL_DEBLOAT'; payload: boolean }
  | { type: 'SET_CUSTOM_SCRIPTS'; payload: string }
  | { type: 'SET_LOCALIZATION'; payload: LocalizationSettings }
  | { type: 'UPDATE_LOCALIZATION'; payload: Partial<LocalizationSettings> }
  | { type: 'SET_DISK_CONFIG'; payload: DiskConfig }
  | { type: 'SET_WINDOWS_EDITION'; payload: WindowsEdition }
  | { type: 'SET_NETWORK_SECURITY'; payload: GeneralNetworkSecurity }
  | { type: 'UPDATE_NETWORK_SECURITY'; payload: Partial<GeneralNetworkSecurity> }
  | { type: 'SET_SYSTEM_TWEAKS'; payload: SystemTweak[] }
  | { type: 'TOGGLE_TWEAK'; payload: string }
  | { type: 'SET_ALL_TWEAKS'; payload: boolean }
  | { type: 'SET_SOFTWARE_PACKAGES'; payload: SoftwarePackage[] }
  | { type: 'TOGGLE_SOFTWARE'; payload: string }
  | { type: 'SET_ALL_SOFTWARE'; payload: boolean }
  | { type: 'SET_ADVANCED_NETWORK'; payload: AdvancedNetwork }
  | { type: 'UPDATE_ADVANCED_NETWORK'; payload: Partial<AdvancedNetwork> }
  | { type: 'SET_UX_DEEP_TWEAKS'; payload: UXDeepTweaks }
  | { type: 'SET_OEM_BRANDING'; payload: OEMBranding }
  | { type: 'UPDATE_OEM_BRANDING'; payload: Partial<OEMBranding> }
  | { type: 'SET_ACTIVE_TAB'; payload: TabId }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'SET_SHOW_SUMMARY'; payload: boolean }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'ADD_CHANGE'; payload: ChangeLog }
  | { type: 'SET_PRESET'; payload: PresetMode }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'RESET' }
  | { type: 'SET_CREATE_MODE' };

const initialState: AppState = {
  parsedData: null,
  isCreateMode: false,
  language: detectLanguage(),
  preset: 'default',
  general: { bypassTPMCheck: true, bypassSecureBootCheck: true, bypassRAMCheck: true, hideEULA: true, bypassStorageCheck: true, bypassCPUCheck: true },
  users: [], debloat: [],
  localization: { systemLocale: 'en-US', uiLanguage: 'en-US', userLocale: 'en-US', inputLocale: '0409:00000409', setupUILanguage: 'en-US' },
  diskConfig: { mode: 'auto', firmware: 'UEFI' },
  windowsEdition: { edition: 'Pro', productKey: '', autoAcceptEULA: true },
  networkSecurity: { networkType: 'Private', disableDefender: false, disableSmartScreen: false, enableRDP: false, enableICMP: false },
  systemTweaks: [],
  softwarePackages: [],
  advancedNetwork: { ipMode: 'dhcp', staticIP: '', subnetMask: '', defaultGateway: '', dnsPresets: [], customDNS: '', disableNetBIOS: false, disableIPv6: false, disableSMBv1: false },
  uxDeepTweaks: { powerScheme: 'balanced', skipFirstLoginAnimation: false, classicContextMenu: false, disableStickyKeys: false },
  oemBranding: { manufacturer: '', model: '', supportURL: '', supportHours: '', phone: '', wallpaperUrl: '' },
  customScripts: '',
  activeTab: 'general', isLoading: false, isGenerating: false, changeLog: [], toasts: [], showSummary: false,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_PARSED_DATA':
      return { ...state, parsedData: action.payload, general: action.payload.general, users: action.payload.users, debloat: action.payload.debloat, localization: action.payload.localization, diskConfig: action.payload.diskConfig, windowsEdition: action.payload.windowsEdition, networkSecurity: action.payload.networkSecurity, systemTweaks: action.payload.systemTweaks, softwarePackages: action.payload.softwarePackages, advancedNetwork: action.payload.advancedNetwork, uxDeepTweaks: action.payload.uxDeepTweaks, oemBranding: action.payload.oemBranding, customScripts: action.payload.customScripts, isLoading: false, changeLog: [] };
    case 'SET_GENERAL': return { ...state, general: action.payload };
    case 'UPDATE_GENERAL': return { ...state, general: { ...state.general, ...action.payload } };
    case 'SET_USERS': return { ...state, users: action.payload };
    case 'SET_DEBLOAT': return { ...state, debloat: action.payload };
    case 'TOGGLE_DEBLOAT': return { ...state, debloat: state.debloat.map((i) => i.id === action.payload ? { ...i, enabled: !i.enabled } : i) };
    case 'SET_ALL_DEBLOAT': return { ...state, debloat: state.debloat.map((i) => ({ ...i, enabled: action.payload })) };
    case 'SET_CUSTOM_SCRIPTS': return { ...state, customScripts: action.payload };
    case 'SET_LOCALIZATION': return { ...state, localization: action.payload };
    case 'UPDATE_LOCALIZATION': return { ...state, localization: { ...state.localization, ...action.payload } };
    case 'SET_DISK_CONFIG': return { ...state, diskConfig: action.payload };
    case 'SET_WINDOWS_EDITION': return { ...state, windowsEdition: action.payload };
    case 'SET_NETWORK_SECURITY': return { ...state, networkSecurity: action.payload };
    case 'UPDATE_NETWORK_SECURITY': return { ...state, networkSecurity: { ...state.networkSecurity, ...action.payload } };
    case 'SET_SYSTEM_TWEAKS': return { ...state, systemTweaks: action.payload };
    case 'TOGGLE_TWEAK': return { ...state, systemTweaks: state.systemTweaks.map((t) => t.id === action.payload ? { ...t, enabled: !t.enabled } : t) };
    case 'SET_ALL_TWEAKS': return { ...state, systemTweaks: state.systemTweaks.map((t) => ({ ...t, enabled: action.payload })) };
    case 'SET_SOFTWARE_PACKAGES': return { ...state, softwarePackages: action.payload };
    case 'TOGGLE_SOFTWARE': return { ...state, softwarePackages: state.softwarePackages.map((p) => p.id === action.payload ? { ...p, enabled: !p.enabled } : p) };
    case 'SET_ALL_SOFTWARE': return { ...state, softwarePackages: state.softwarePackages.map((p) => ({ ...p, enabled: action.payload })) };
    case 'SET_ADVANCED_NETWORK': return { ...state, advancedNetwork: action.payload };
    case 'UPDATE_ADVANCED_NETWORK': return { ...state, advancedNetwork: { ...state.advancedNetwork, ...action.payload } };
    case 'SET_UX_DEEP_TWEAKS': return { ...state, uxDeepTweaks: action.payload };
    case 'SET_OEM_BRANDING': return { ...state, oemBranding: action.payload };
    case 'UPDATE_OEM_BRANDING': return { ...state, oemBranding: { ...state.oemBranding, ...action.payload } };
    case 'SET_ACTIVE_TAB': return { ...state, activeTab: action.payload };
    case 'SET_LOADING': return { ...state, isLoading: action.payload };
    case 'SET_GENERATING': return { ...state, isGenerating: action.payload };
    case 'SET_SHOW_SUMMARY': return { ...state, showSummary: action.payload };
    case 'ADD_TOAST': return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST': return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };
    case 'ADD_CHANGE': return { ...state, changeLog: [...state.changeLog, action.payload] };
    case 'SET_PRESET': {
      if (action.payload === 'minimal') {
        return { ...state, preset: 'minimal', users: [] };
      }
      const defaultUsers = [{ id: 'user-0', name: 'Administrator', password: '', group: 'Administrators' as const }];
      return {
        ...state, preset: 'default',
        users: state.users.length ? state.users : defaultUsers,
        localization: state.preset === 'minimal' ? { systemLocale: 'en-US', uiLanguage: 'en-US', userLocale: 'en-US', inputLocale: '0409:00000409', setupUILanguage: 'en-US' } : state.localization,
      };
    }
    case 'SET_LANGUAGE':
      if (typeof window !== 'undefined') {
        localStorage.setItem('unattendforge-lang', action.payload);
      }
      return { ...state, language: action.payload };
    case 'SET_CREATE_MODE':
      const defTweaks = getDefaultSystemTweaks();
      const defDebloat = getDefaultDebloatItems();
      const defSoftware = getDefaultSoftwarePackages();
      return {
        ...initialState,
        isCreateMode: true,
        preset: 'default',
        parsedData: {
          general: { bypassTPMCheck: true, bypassSecureBootCheck: true, bypassRAMCheck: true, hideEULA: true, bypassStorageCheck: true, bypassCPUCheck: true },
          users: [{ id: 'user-0', name: 'Administrator', password: '', group: 'Administrators' as const }],
          debloat: defDebloat,
          localization: { systemLocale: 'cs-CZ', uiLanguage: 'cs-CZ', userLocale: 'cs-CZ', inputLocale: '0405:00000405', setupUILanguage: 'cs-CZ' },
          diskConfig: { mode: 'keep' as const, firmware: 'UEFI' as const },
          windowsEdition: { edition: 'Pro', productKey: '', autoAcceptEULA: true },
          networkSecurity: { networkType: 'Private' as const, disableDefender: false, disableSmartScreen: false, enableRDP: false, enableICMP: false },
          systemTweaks: defTweaks,
          softwarePackages: defSoftware,
          advancedNetwork: { ipMode: 'dhcp' as const, staticIP: '', subnetMask: '', defaultGateway: '', dnsPresets: [], customDNS: '', disableNetBIOS: false, disableIPv6: false, disableSMBv1: false },
          uxDeepTweaks: { powerScheme: 'balanced' as const, skipFirstLoginAnimation: false, classicContextMenu: false, disableStickyKeys: false },
          oemBranding: { manufacturer: '', model: '', supportURL: '', supportHours: '', phone: '', wallpaperUrl: '' },
          customScripts: '',
          rawCDATA: '',
          nonCdataXml: '',
          cdataWrapperStart: '',
          cdataWrapperEnd: '',
          filename: 'autounattend.xml',
        },
        general: { bypassTPMCheck: true, bypassSecureBootCheck: true, bypassRAMCheck: true, hideEULA: true, bypassStorageCheck: true, bypassCPUCheck: true },
        users: [{ id: 'user-0', name: 'Administrator', password: '', group: 'Administrators' }],
        localization: { systemLocale: 'cs-CZ', uiLanguage: 'cs-CZ', userLocale: 'cs-CZ', inputLocale: '0405:00000405', setupUILanguage: 'cs-CZ' },
        diskConfig: { mode: 'keep', firmware: 'UEFI' },
        systemTweaks: defTweaks,
        debloat: defDebloat,
        softwarePackages: defSoftware,
        changeLog: [],
      };
    case 'RESET': return initialState;
    default: return state;
  }
}

interface AppContextType {
  state: AppState; dispatch: React.Dispatch<Action>;
  addToast: (type: ToastMessage['type'], message: string) => void;
  addChange: (type: ChangeLog['type'], label: string, detail: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const addToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    dispatch({ type: 'ADD_TOAST', payload: { id, type, message } });
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 4000);
  }, []);
  const addChange = useCallback((type: ChangeLog['type'], label: string, detail: string) => {
    dispatch({ type: 'ADD_CHANGE', payload: { type, label, detail } });
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('unattendforge-lang');
    if (stored === 'cs' || stored === 'de') {
      dispatch({ type: 'SET_LANGUAGE', payload: stored });
    } else {
      const nav = (navigator.language || '').slice(0, 2);
      if (nav === 'cs' || nav === 'de') {
        dispatch({ type: 'SET_LANGUAGE', payload: nav });
      }
    }
  }, []);

  return <AppContext.Provider value={{ state, dispatch, addToast, addChange }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
