import { XMLParser } from 'fast-xml-parser';
import {
  ParsedData, DebloatItem, GeneralSettings, LocalizationSettings,
  DiskConfig, WindowsEdition, GeneralNetworkSecurity, SystemTweak,
  SoftwarePackage, AdvancedNetwork, UXDeepTweaks, OEMBranding,
} from './types';

const DEFAULT_GENERAL: GeneralSettings = {
  bypassTPMCheck: true, bypassSecureBootCheck: true, bypassRAMCheck: true,
  hideEULA: true, bypassStorageCheck: true, bypassCPUCheck: true,
};

// --- Debloat static catalog ---
const DEBLOAT_CATALOG: { id: string; appName: string; displayName: string; description: string }[] = [
  { id: 'clipchamp', appName: 'Clipchamp.Clipchamp', displayName: 'Microsoft Clipchamp', description: 'Video editor' },
  { id: 'copilot', appName: 'Microsoft.549981C3F5F10', displayName: 'Cortana / Copilot', description: 'AI assistant / voice assistant' },
  { id: 'bingnews', appName: 'Microsoft.BingNews', displayName: 'MSN News', description: 'News aggregator' },
  { id: 'bingweather', appName: 'Microsoft.BingWeather', displayName: 'MSN Weather', description: 'Weather app' },
  { id: 'xbox-gaming', appName: 'Microsoft.GamingApp', displayName: 'Xbox App', description: 'Xbox gaming' },
  { id: 'xbox-overlay', appName: 'Microsoft.XboxGameOverlay', displayName: 'Xbox Game Overlay', description: 'Xbox overlay' },
  { id: 'xbox-speech', appName: 'Microsoft.XboxSpeechToTextOverlay', displayName: 'Xbox Speech To Text', description: 'Xbox voice overlay' },
  { id: 'gethelp', appName: 'Microsoft.GetHelp', displayName: 'Get Help', description: 'Help app' },
  { id: 'feedbackhub', appName: 'Microsoft.WindowsFeedbackHub', displayName: 'Feedback Hub', description: 'Feedback collector' },
  { id: 'solitaire', appName: 'Microsoft.MicrosoftSolitaireCollection', displayName: 'Solitaire Collection', description: 'Microsoft Solitaire' },
  { id: 'mixedreality', appName: 'Microsoft.MixedReality.Portal', displayName: 'Mixed Reality Portal', description: 'Mixed reality portal' },
  { id: 'zunevideo', appName: 'Microsoft.ZuneVideo', displayName: 'Filmy a TV pořady', description: 'Movies & TV' },
  { id: 'zunemusic', appName: 'Microsoft.ZuneMusic', displayName: 'Groove Music / Media Player', description: 'Music player' },
  { id: 'camera', appName: 'Microsoft.WindowsCamera', displayName: 'Camera', description: 'Windows Camera app' },
  { id: 'people', appName: 'Microsoft.People', displayName: 'People', description: 'People / Contacts app' },
  { id: 'skype', appName: 'Microsoft.SkypeApp', displayName: 'Skype', description: 'Video calling app' },
  { id: 'tips', appName: 'Microsoft.Getstarted', displayName: 'Tips', description: 'Windows tips collection' },
];

// --- Software winget catalog ---
const SOFTWARE_CATALOG: Omit<SoftwarePackage, 'enabled'>[] = [
  { id: 'chrome', wingetId: 'Google.Chrome', name: 'Google Chrome', category: 'browsers', description: 'Fast and secure web browser' },
  { id: 'firefox', wingetId: 'Mozilla.Firefox', name: 'Mozilla Firefox', category: 'browsers', description: 'Privacy-focused browser' },
  { id: 'brave', wingetId: 'Brave.Brave', name: 'Brave Browser', category: 'browsers', description: 'Privacy browser with built-in adblock' },
  { id: 'vscode', wingetId: 'Microsoft.VisualStudioCode', name: 'Visual Studio Code', category: 'development', description: 'Code editor by Microsoft' },
  { id: 'notepadpp', wingetId: 'Notepad++.Notepad++', name: 'Notepad++', category: 'development', description: 'Advanced text editor' },
  { id: 'git', wingetId: 'Git.Git', name: 'Git', category: 'development', description: 'Distributed version control' },
  { id: '7zip', wingetId: '7zip.7zip', name: '7-Zip', category: 'utilities', description: 'File archiver' },
  { id: 'winrar', wingetId: 'RARLab.WinRAR', name: 'WinRAR', category: 'utilities', description: 'Archive manager' },
  { id: 'powertoys', wingetId: 'Microsoft.PowerToys', name: 'PowerToys', category: 'utilities', description: 'Windows power utilities' },
  { id: 'discord', wingetId: 'Discord.Discord', name: 'Discord', category: 'communication', description: 'Voice & text chat for gamers' },
  { id: 'spotify', wingetId: 'Spotify.Spotify', name: 'Spotify', category: 'multimedia', description: 'Music streaming app' },
  { id: 'telegram', wingetId: 'Telegram.TelegramDesktop', name: 'Telegram', category: 'communication', description: 'Secure messaging app' },
  { id: 'vlc', wingetId: 'VideoLAN.VLC', name: 'VLC Media Player', category: 'multimedia', description: 'Universal media player' },
  { id: 'obs', wingetId: 'OBSProject.OBSStudio', name: 'OBS Studio', category: 'multimedia', description: 'Streaming & recording' },
  { id: 'steam', wingetId: 'Valve.Steam', name: 'Steam', category: 'games', description: 'Gaming platform' },
];

function extractAppName(line: string): string | null {
  const m = line.match(/\*([A-Za-z0-9._+\- ]+)\*/);
  return m ? m[1].trim() : null;
}

const TWEAK_DEFS: Omit<SystemTweak, 'enabled'>[] = [
  // Privacy
  { id: 'disable-telemetry', label: 'Disable Telemetry & Data Collection', description: 'Disable telemetry and data collection', category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection" /v AllowTelemetry /t REG_DWORD /d 0 /f' },
  { id: 'disable-ad-id', label: 'Disable Advertising ID', description: 'Disable advertising ID tracking', category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo" /v Enabled /t REG_DWORD /d 0 /f' },
  { id: 'disable-lock-tips', label: 'Disable Lock Screen Tips', description: 'Disable diagnostic data tips on lock screen', category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager" /v SubscribedContent-338387Enabled /t REG_DWORD /d 0 /f' },
  { id: 'disable-bing-search', label: 'Disable Bing Search in Start', description: 'Disable Bing search integration in Start menu', category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Policies\\Microsoft\\Windows\\Explorer" /v DisableSearchBoxSuggestions /t REG_DWORD /d 1 /f' },
  // UI & Explorer
  { id: 'classic-context-menu', label: 'Classic Context Menu (Win11)', description: 'Restore full right-click context menu in Windows 11', category: 'ui', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32" /f /ve' },
  { id: 'show-file-extensions', label: 'Show File Extensions', description: 'Display known file type extensions in Explorer', category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v HideFileExt /t REG_DWORD /d 0 /f' },
  { id: 'show-hidden-files', label: 'Show Hidden & System Files', description: 'Display hidden and system-protected files in Explorer', category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v Hidden /t REG_DWORD /d 1 /f' },
  { id: 'hide-widgets', label: 'Hide Widgets Icon on Taskbar', description: 'Hide the widgets button from the taskbar', category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v TaskbarDa /t REG_DWORD /d 0 /f' },
  { id: 'hide-search-chat', label: 'Hide Search / Chat Icon', description: 'Hide the search box or chat icon on taskbar', category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Search" /v SearchboxTaskbarMode /t REG_DWORD /d 0 /f' },
  // Performance
  { id: 'disable-hibernate', label: 'Disable Hibernation', description: 'Turn off hibernation and delete hiberfil.sys', category: 'performance', powershellCommand: 'powercfg.exe /hibernate off', regCommand: 'powercfg.exe /hibernate off' },
  { id: 'enable-long-paths', label: 'Enable Long Paths (>260 chars)', description: 'Allow file paths longer than 260 characters', category: 'performance', powershellCommand: '', regCommand: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem" /v LongPathsEnabled /t REG_DWORD /d 1 /f' },
  { id: 'disable-sticky-keys', label: 'Disable Sticky Keys', description: 'Disable the popup prompt on 5x Shift press', category: 'performance', powershellCommand: '', regCommand: 'reg add "HKCU\\Control Panel\\Accessibility\\StickyKeys" /v Flags /t REG_SZ /d "506" /f' },
  { id: 'skip-login-animation', label: 'Skip First-Login Animation', description: 'Skip the "We are preparing your PC" animation on first login', category: 'performance', powershellCommand: '', regCommand: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System" /v EnableFirstLogonAnimation /t REG_DWORD /d 0 /f' },
];

const UX_DEFAULTS: UXDeepTweaks = {
  powerScheme: 'balanced',
  skipFirstLoginAnimation: false,
  classicContextMenu: false,
  disableStickyKeys: false,
};

function extractTweaksFromScript(script: string): SystemTweak[] {
  return TWEAK_DEFS.map((def) => {
    const safeCmd = def.powershellCommand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const safeReg = def.regCommand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = safeReg ? new RegExp(`(${safeCmd}|${safeReg})`, 'i') : new RegExp(safeCmd, 'i');
    const match = script.match(pattern);
    return { ...def, enabled: match ? !script.substring(0, match.index!).split('\n').pop()!.trim().startsWith('#') : false };
  });
}

function extractSoftwareFromScript(script: string): SoftwarePackage[] {
  return SOFTWARE_CATALOG.map((pkg) => {
    const pattern = new RegExp(`winget install.*--id\\s+${pkg.wingetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
    const match = script.match(pattern);
    return { ...pkg, enabled: match ? !script.substring(0, match.index!).split('\n').pop()!.trim().startsWith('#') : false };
  });
}

function extractUXFromScript(script: string): UXDeepTweaks {
  const r: UXDeepTweaks = { ...UX_DEFAULTS };
  if (/powercfg\s+\/setactive\s+SCHEME_MIN/i.test(script)) r.powerScheme = 'high-performance';
  if (/e9a42b02-d5df-448d-aa00-03f14749eb61/i.test(script) || /Ultimate\s+Performance/i.test(script)) r.powerScheme = 'ultimate-performance';
  if (/86ca1aa0-34aa-4e8b-a509-50c905bae2a2/i.test(script) && !/^#.*86ca1aa0/m.test(script)) r.classicContextMenu = true;
  if (/StickyKeys/i.test(script) && /Flags.*510/i.test(script) && !/^#.*StickyKeys/m.test(script)) r.disableStickyKeys = true;
  if (/SkipMachineOOBE|first.?login.?animation|SkipMyComputer/i.test(script)) r.skipFirstLoginAnimation = true;
  return r;
}

function extractOEMFromXML(parsed: Record<string, unknown>, rawCDATA: string): OEMBranding {
  const def: OEMBranding = { manufacturer: '', model: '', supportURL: '', supportHours: '', phone: '', wallpaperUrl: '' };
  try {
    const unattend = parsed?.unattend as Record<string, unknown> | undefined;
    const settings = unattend?.settings as Array<Record<string, unknown>> | undefined;
    const oobe = settings?.find((s) => s['@_pass'] === 'oobeSystem');
    const comp = oobe?.component as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const arr = Array.isArray(comp) ? comp : comp ? [comp] : [];
    const shell = arr.find((c) => c['@_name'] === 'Microsoft-Windows-Shell-Setup') as Record<string, unknown> | undefined;
    const oem = shell?.OEMInformation as Record<string, unknown> | undefined;
    if (oem) {
      def.manufacturer = String(oem.Manufacturer || '');
      def.model = String(oem.Model || '');
      def.supportURL = String(oem.SupportURL || '');
      def.supportHours = String(oem.SupportHours || '');
      def.phone = String(oem.Phone || '');
    }
  } catch { /* ok */ }

  const wm = rawCDATA.match(/Invoke-WebRequest.*-OutFile\s+"C:\\Windows\\web\\wallpaper\\[^"]+"/i);
  if (wm) {
    const urlM = rawCDATA.match(/-Uri\s+"([^"]+)"/i);
    if (urlM) def.wallpaperUrl = urlM[1];
  }

  return def;
}

function extractAdvancedNetwork(parsed: Record<string, unknown>, rawCDATA: string): AdvancedNetwork {
  const def: AdvancedNetwork = {
    ipMode: 'dhcp', staticIP: '', subnetMask: '', defaultGateway: '',
    dnsPresets: [], customDNS: '', disableNetBIOS: false, disableIPv6: false, disableSMBv1: false,
  };
  try {
    const unattend = parsed?.unattend as Record<string, unknown> | undefined;
    const settings = unattend?.settings as Array<Record<string, unknown>> | undefined;
    const specialize = settings?.find((s) => s['@_pass'] === 'specialize');
    const comp = specialize?.component as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const arr = Array.isArray(comp) ? comp : comp ? [comp] : [];
    const tcpip = arr.find((c) => c['@_name'] === 'Microsoft-Windows-TCPIP') as Record<string, unknown> | undefined;
    const ifaces = tcpip?.Interfaces as Record<string, unknown> | undefined;
    const rawIface = ifaces?.Interface as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const iface = (Array.isArray(rawIface) ? rawIface[0] : rawIface) as Record<string, unknown> | undefined;
    const ipv4 = iface?.Ipv4Settings as Record<string, unknown> | undefined;
    if (ipv4?.DhcpEnabled === false || String(ipv4?.DhcpEnabled) === 'false') {
      def.ipMode = 'static';
      const rawRoutes = (iface?.Routes as Record<string, unknown> | undefined)?.Route as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
      const route = (Array.isArray(rawRoutes) ? rawRoutes[0] : rawRoutes) as Record<string, unknown> | undefined;
      if (route) { def.staticIP = String(route?.IpAddress || ''); def.subnetMask = String(route?.SubnetMask || ''); def.defaultGateway = String(route?.Gateway || ''); }
      const dnsRaw = iface?.DNSServerSearchOrder as string | Array<string> | Record<string, unknown> | undefined;
      if (Array.isArray(dnsRaw)) def.dnsPresets = dnsRaw;
      else if (typeof dnsRaw === 'string') def.dnsPresets = [dnsRaw];
      else if (dnsRaw && typeof dnsRaw === 'object') { const txt = (dnsRaw as Record<string, unknown>)?.['#text']; if (txt) def.dnsPresets = [String(txt)]; }
    }
  } catch { /* ok */ }

  if (/DisableNetBIOS|NetBIOS.*0/i.test(rawCDATA) && !/^#.*DisableNetBIOS/m.test(rawCDATA)) def.disableNetBIOS = true;
  if (/DisableIPv6|IPv6.*disabled/i.test(rawCDATA) && !/^#.*DisableIPv6/m.test(rawCDATA)) def.disableIPv6 = true;
  if (/SMB1Protocol|Disable-WindowsOptionalFeature.*SMB1/i.test(rawCDATA) && !/^#.*SMB1/m.test(rawCDATA)) def.disableSMBv1 = true;

  return def;
}

export function parseUnattendXML(xmlContent: string): ParsedData {
  const parser = new XMLParser({
    ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text',
    preserveOrder: false, trimValues: false, parseAttributeValue: false, parseTagValue: false,
  });

  let rawCDATA = '', nonCdataXml = xmlContent, cdataWrapperStart = '', cdataWrapperEnd = '';
  const cdataMatch = xmlContent.match(/(<Extensions[^>]*>[\s\S]*?<File[^>]*>\s*)(<!\[CDATA\[)([\s\S]*?)(\]\]>)([\s\S]*?<\/File>\s*<\/Extensions>)/i);
  if (cdataMatch) {
    cdataWrapperStart = cdataMatch[1] + '<![CDATA[';
    rawCDATA = cdataMatch[3];
    cdataWrapperEnd = ']]>' + cdataMatch[5];
    nonCdataXml = xmlContent.replace(/<Extensions[^>]*>[\s\S]*?<\/Extensions>/i, '<!-- UNATTENDFORGE_CDATA_PLACEHOLDER -->');
  }

  const lines = rawCDATA.split(/\r?\n/);
  const debloatItems: DebloatItem[] = [];
  let inCustomSection = false;
  const customLines: string[] = [];
  const bypassLines: Record<string, boolean> = { bypassTPMCheck: false, bypassSecureBootCheck: false, bypassRAMCheck: false, hideEULA: false, bypassStorageCheck: false, bypassCPUCheck: false };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#\s*Start here/i.test(line.trim())) { inCustomSection = true; customLines.push(line); continue; }
    if (/^#\s*End here/i.test(line.trim())) { customLines.push(line); inCustomSection = false; continue; }
    if (inCustomSection) { customLines.push(line); continue; }

    if (/Remove-AppxPackage/i.test(line)) {
      const appName = extractAppName(line);
      if (appName) {
        const cat = DEBLOAT_CATALOG.find((c) => c.appName.toLowerCase() === appName.toLowerCase());
        debloatItems.push({ id: cat ? cat.id : `app-${debloatItems.length}`, appName, displayName: cat?.displayName || appName, description: cat?.description || 'Windows App Package', enabled: !line.trim().startsWith('#'), originalLine: line, lineIndex: i });
      }
    }
    if (/BypassTPMCheck/i.test(line)) bypassLines.bypassTPMCheck = !line.trim().startsWith('#');
    if (/BypassSecureBootCheck/i.test(line)) bypassLines.bypassSecureBootCheck = !line.trim().startsWith('#');
    if (/BypassRAMCheck/i.test(line)) bypassLines.bypassRAMCheck = !line.trim().startsWith('#');
    if (/BypassStorageCheck/i.test(line)) bypassLines.bypassStorageCheck = !line.trim().startsWith('#');
    if (/BypassCPUCheck/i.test(line)) bypassLines.bypassCPUCheck = !line.trim().startsWith('#');
    if (/HideEULA|SkipEULA|SkipMachineOOBE/i.test(line)) bypassLines.hideEULA = !line.trim().startsWith('#');
  }

  // Merge static debloat catalog — items not found in CDATA added as disabled
  for (const catItem of DEBLOAT_CATALOG) {
    if (!debloatItems.some((d) => d.appName === catItem.appName)) {
      debloatItems.push({ id: catItem.id, appName: catItem.appName, displayName: catItem.displayName, description: catItem.description, enabled: false, originalLine: '', lineIndex: -1 });
    }
  }

  let parsed: Record<string, unknown> = {};
  try { parsed = parser.parse(xmlContent) as Record<string, unknown>; } catch { parsed = {}; }

  const users: ParsedData['users'] = [];
  try {
    const unattend = parsed?.unattend as Record<string, unknown> | undefined;
    const settings = unattend?.settings as Array<Record<string, unknown>> | undefined;
    const oobeSettings = settings?.find?.((s: Record<string, unknown>) => s['@_pass'] === 'oobeSystem');
    const shellSetup = oobeSettings?.component as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const shellArr = Array.isArray(shellSetup) ? shellSetup : shellSetup ? [shellSetup] : [];
    const shell = shellArr.find((c) => c['@_name'] === 'Microsoft-Windows-Shell-Setup') as Record<string, unknown> | undefined;
    const userAccounts = shell?.UserAccounts as Record<string, unknown> | undefined;
    const localAccounts = userAccounts?.LocalAccounts as Record<string, unknown> | undefined;
    const localAccount = localAccounts?.LocalAccount as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    if (localAccount) {
      const accounts = Array.isArray(localAccount) ? localAccount : [localAccount];
      accounts.forEach((acct: Record<string, unknown>, idx: number) => {
        const pw = acct?.Password as Record<string, unknown> | undefined;
        const val = pw?.Value as Record<string, unknown> | string | undefined;
        users.push({
          id: `user-${idx}`, name: String(acct?.Name || acct?.DisplayName || `User${idx}`),
          password: typeof val === 'object' ? String((val as Record<string, unknown>)?.['#text'] || '') : String(val || ''),
          group: (String(acct?.Group || acct?.GroupUser || 'Administrators') as 'Administrators' | 'Users'),
        });
      });
    }
  } catch { /* ok */ }
  if (users.length === 0) users.push({ id: 'user-0', name: 'Administrator', password: '', group: 'Administrators' });

  const general: GeneralSettings = { ...DEFAULT_GENERAL, ...bypassLines };
  const localization = extractLocalization(parsed);
  const diskConfig = extractDiskConfig(parsed, xmlContent);
  const windowsEdition = extractWindowsEdition(parsed);
  const networkSecurity = extractNetworkSecurity(parsed, rawCDATA);
  const systemTweaks = extractTweaksFromScript(rawCDATA);
  const softwarePackages = extractSoftwareFromScript(rawCDATA);
  const advancedNetwork = extractAdvancedNetwork(parsed, rawCDATA);
  const uxDeepTweaks = extractUXFromScript(rawCDATA);
  const oemBranding = extractOEMFromXML(parsed, rawCDATA);

  return {
    general, users, debloat: debloatItems, localization, diskConfig,
    windowsEdition, networkSecurity, systemTweaks, softwarePackages,
    advancedNetwork, uxDeepTweaks, oemBranding,
    customScripts: customLines.join('\n'), rawCDATA, nonCdataXml,
    cdataWrapperStart, cdataWrapperEnd, filename: 'autounattend.xml',
  };
}

// --- helper extraction functions ---

function localeToInputLocale(locale: string): string {
  const m: Record<string, string> = { 'cs-CZ': '0405:00000405', 'en-US': '0409:00000409', 'de-DE': '0407:00000407', 'fr-FR': '040C:0000040C', 'es-ES': '040A:0000040A', 'it-IT': '0410:00000410', 'pl-PL': '0415:00000415' };
  return m[locale] || '0409:00000409';
}

function findComponentInPass(parsed: Record<string, unknown>, passName: string, componentName: string): Record<string, unknown> | undefined {
  try {
    const settings = (parsed?.unattend as Record<string, unknown> | undefined)?.settings as Array<Record<string, unknown>> | undefined;
    const pass = settings?.find((s) => s['@_pass'] === passName);
    if (!pass) return undefined;
    const comps = pass?.component as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    if (!comps) return undefined;
    const arr = Array.isArray(comps) ? comps : [comps];
    return arr.find((c) => c['@_name'] === componentName) as Record<string, unknown> | undefined;
  } catch { return undefined; }
}

function extractLocalization(parsed: Record<string, unknown>): LocalizationSettings {
  const def: LocalizationSettings = { systemLocale: 'en-US', uiLanguage: 'en-US', userLocale: 'en-US', inputLocale: '0409:00000409', setupUILanguage: 'en-US' };
  try {
    const comp = findComponentInPass(parsed, 'windowsPE', 'Microsoft-Windows-International-Core-WinPE');
    if (!comp) return def;
    return {
      systemLocale: String(comp.SystemLocale || def.systemLocale),
      uiLanguage: String(comp.UILanguage || def.uiLanguage),
      userLocale: String(comp.UserLocale || def.userLocale),
      inputLocale: String(comp.InputLocale || localeToInputLocale(def.uiLanguage)),
      setupUILanguage: String((comp.SetupUILanguage as Record<string, unknown> | undefined)?.UILanguage || def.setupUILanguage),
    };
  } catch { return def; }
}

function extractDiskConfig(parsed: Record<string, unknown>, xmlContent: string): DiskConfig {
  if (!/<DiskConfiguration>/i.test(xmlContent)) return { mode: 'auto', firmware: 'UEFI' };
  try {
    const comp = findComponentInPass(parsed, 'windowsPE', 'Microsoft-Windows-Setup');
    const dc = comp?.DiskConfiguration as Record<string, unknown> | undefined;
    const rawDisk = dc?.Disk as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const disk = (Array.isArray(rawDisk) ? rawDisk : rawDisk ? [rawDisk] : [])[0] as Record<string, unknown> | undefined;
    const wipe = disk?.WillWipeDisk === true || String(disk?.WillWipeDisk) === 'true';
    const cp = (disk?.CreatePartitions as Record<string, unknown> | undefined)?.CreatePartition as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const parts = Array.isArray(cp) ? cp : cp ? [cp] : [];
    return { mode: wipe ? 'auto' : 'keep', firmware: parts.some((p) => String(p.Type) === 'EFI') ? 'UEFI' : 'BIOS' };
  } catch { return { mode: 'auto', firmware: 'UEFI' }; }
}

function extractWindowsEdition(parsed: Record<string, unknown>): WindowsEdition {
  try {
    const comp = findComponentInPass(parsed, 'windowsPE', 'Microsoft-Windows-Setup');
    const ud = comp?.UserData as Record<string, unknown> | undefined;
    const pk = ((ud?.ProductKey as Record<string, unknown> | undefined)?.Key as string) || '';
    const eula = ud?.AcceptEula === true || String(ud?.AcceptEula) === 'true';
    const ii = comp?.ImageInstall as Record<string, unknown> | undefined;
    const osImage = ii?.OSImage as Record<string, unknown> | undefined;
    const installFrom = osImage?.InstallFrom as Record<string, unknown> | undefined;
    const rawMeta = installFrom?.MetaData as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const meta = (Array.isArray(rawMeta) ? rawMeta : rawMeta ? [rawMeta] : [])[0];
    const name = meta?.Value as string | undefined;
    let ed = 'Pro';
    if (name) { if (name.includes('Home')) ed = 'Home'; else if (name.includes('Enterprise')) ed = 'Enterprise'; else if (name.includes('Education')) ed = 'Education'; }
    return { edition: ed, productKey: pk, autoAcceptEULA: eula };
  } catch { return { edition: 'Pro', productKey: '', autoAcceptEULA: true }; }
}

function extractNetworkSecurity(parsed: Record<string, unknown>, rawCDATA: string): GeneralNetworkSecurity {
  const r: GeneralNetworkSecurity = { networkType: 'Private', disableDefender: false, disableSmartScreen: false, enableRDP: false, enableICMP: false };
  try {
    const comp = findComponentInPass(parsed, 'specialize', 'Microsoft-Windows-TerminalServices-LocalSessionManager');
    const deny = comp?.fDenyTSConnections;
    r.enableRDP = deny === false || String(deny) === 'false';
  } catch { /* ok */ }
  if (/DisableAntiSpyware.*1/i.test(rawCDATA)) r.disableDefender = true;
  if (/EnableSmartScreen.*0/i.test(rawCDATA)) r.disableSmartScreen = true;
  if (/ICMP|inbound\s+echo/i.test(rawCDATA)) r.enableICMP = true;
  return r;
}

export function getDefaultSystemTweaks(): SystemTweak[] {
  return TWEAK_DEFS.map((t) => ({ ...t, enabled: false }));
}

export function getDefaultDebloatItems(): DebloatItem[] {
  return DEBLOAT_CATALOG.map((c) => ({ ...c, enabled: false, originalLine: '', lineIndex: -1 }));
}

export function getDefaultSoftwarePackages(): SoftwarePackage[] {
  return SOFTWARE_CATALOG.map((p) => ({ ...p, enabled: false }));
}
