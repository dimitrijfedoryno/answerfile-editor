export type LocaleString = { en: string; cs: string; de: string };

export type Language = keyof LocaleString;

export function localeLabel(s: LocaleString | string, lang: Language): string {
  if (typeof s === 'string') return s;
  return s[lang] || s.en;
}

export interface UserAccount {
  id: string;
  name: string;
  password: string;
  group: 'Administrators' | 'Users';
  encrypted?: boolean;
}

export interface DebloatItem {
  id: string;
  appName: string;
  displayName: LocaleString;
  description: LocaleString;
  enabled: boolean;
  originalLine: string;
  lineIndex: number;
}

export interface LocalizationSettings {
  systemLocale: string;
  uiLanguage: string;
  userLocale: string;
  inputLocale: string;
  setupUILanguage: string;
}

export interface DiskConfig {
  mode: 'auto' | 'keep';
  firmware: 'UEFI' | 'BIOS';
}

export interface WindowsEdition {
  edition: string;
  productKey: string;
  autoAcceptEULA: boolean;
}

export interface GeneralNetworkSecurity {
  networkType: 'Private' | 'Public';
  disableDefender: boolean;
  disableSmartScreen: boolean;
  enableRDP: boolean;
  enableICMP: boolean;
}

export interface SystemTweak {
  id: string;
  label: LocaleString;
  description: LocaleString;
  category: 'privacy' | 'ui' | 'performance';
  powershellCommand: string;
  regCommand: string;
  enabled: boolean;
}

export interface SoftwarePackage {
  id: string;
  wingetId: string;
  name: LocaleString;
  category: 'browsers' | 'development' | 'games' | 'multimedia' | 'utilities' | 'communication';
  description: LocaleString;
  enabled: boolean;
}

export interface AdvancedNetwork {
  ipMode: 'dhcp' | 'static';
  staticIP: string;
  subnetMask: string;
  defaultGateway: string;
  dnsPresets: string[];
  customDNS: string;
  disableNetBIOS: boolean;
  disableIPv6: boolean;
  disableSMBv1: boolean;
}

export interface UXDeepTweaks {
  powerScheme: 'balanced' | 'high-performance' | 'ultimate-performance';
  skipFirstLoginAnimation: boolean;
  classicContextMenu: boolean;
  disableStickyKeys: boolean;
}

export interface OEMBranding {
  manufacturer: string;
  model: string;
  supportURL: string;
  supportHours: string;
  phone: string;
  wallpaperUrl: string;
}

export interface ParsedData {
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
  rawCDATA: string;
  nonCdataXml: string;
  cdataWrapperStart: string;
  cdataWrapperEnd: string;
  filename: string;
}

export type PresetMode = 'minimal' | 'default';

export interface GeneralSettings {
  bypassTPMCheck: boolean;
  bypassSecureBootCheck: boolean;
  bypassRAMCheck: boolean;
  hideEULA: boolean;
  bypassStorageCheck: boolean;
  bypassCPUCheck: boolean;
}

export interface ChangeLog {
  type: 'modified' | 'added' | 'removed' | 'toggled';
  label: string;
  detail: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export type TabId =
  | 'general' | 'users' | 'debloat' | 'custom'
  | 'localization' | 'storage' | 'windows' | 'network' | 'tweaks'
  | 'software' | 'network-adv' | 'ux-tweaks' | 'branding';
