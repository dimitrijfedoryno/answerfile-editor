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
export const DEBLOAT_CATALOG: { id: string; appName: string; displayName: { en: string; cs: string; de: string }; description: { en: string; cs: string; de: string } }[] = [
  { id: 'clipchamp', appName: 'Clipchamp.Clipchamp', displayName: { en: 'Microsoft Clipchamp', cs: 'Microsoft Clipchamp', de: 'Microsoft Clipchamp' }, description: { en: 'Video editor', cs: 'Video editor', de: 'Videobearbeitung' } },
  { id: 'copilot', appName: 'Microsoft.549981C3F5F10', displayName: { en: 'Cortana / Copilot', cs: 'Cortana / Copilot', de: 'Cortana / Copilot' }, description: { en: 'AI assistant / voice assistant', cs: 'AI asistent / hlasový asistent', de: 'KI-Assistent / Sprachassistent' } },
  { id: 'bingnews', appName: 'Microsoft.BingNews', displayName: { en: 'MSN News', cs: 'MSN Zprávy', de: 'MSN Nachrichten' }, description: { en: 'News aggregator', cs: 'Agregátor zpráv', de: 'Nachrichtenaggregator' } },
  { id: 'bingweather', appName: 'Microsoft.BingWeather', displayName: { en: 'MSN Weather', cs: 'MSN Počasí', de: 'MSN Wetter' }, description: { en: 'Weather app', cs: 'Předpověď počasí', de: 'Wetter-App' } },
  { id: 'xbox-gaming', appName: 'Microsoft.GamingApp', displayName: { en: 'Xbox App', cs: 'Xbox aplikace', de: 'Xbox-App' }, description: { en: 'Xbox gaming', cs: 'Xbox hraní', de: 'Xbox-Spiele' } },
  { id: 'xbox-overlay', appName: 'Microsoft.XboxGameOverlay', displayName: { en: 'Xbox Game Overlay', cs: 'Xbox herní překrytí', de: 'Xbox-Spielüberlagerung' }, description: { en: 'Xbox overlay', cs: 'Xbox překrytí', de: 'Xbox-Overlay' } },
  { id: 'xbox-speech', appName: 'Microsoft.XboxSpeechToTextOverlay', displayName: { en: 'Xbox Speech To Text', cs: 'Xbox řeč na text', de: 'Xbox Sprache-zu-Text' }, description: { en: 'Xbox voice overlay', cs: 'Xbox hlasové překrytí', de: 'Xbox-Sprachüberlagerung' } },
  { id: 'gethelp', appName: 'Microsoft.GetHelp', displayName: { en: 'Get Help', cs: 'Získat pomoc', de: 'Hilfe' }, description: { en: 'Help app', cs: 'Aplikace nápovědy', de: 'Hilfe-App' } },
  { id: 'feedbackhub', appName: 'Microsoft.WindowsFeedbackHub', displayName: { en: 'Feedback Hub', cs: 'Centrum feedbacku', de: 'Feedback-Hub' }, description: { en: 'Feedback collector', cs: 'Sběrač zpětné vazby', de: 'Feedback-Sammler' } },
  { id: 'solitaire', appName: 'Microsoft.MicrosoftSolitaireCollection', displayName: { en: 'Solitaire Collection', cs: 'Solitaire Collection', de: 'Solitaire-Sammlung' }, description: { en: 'Microsoft Solitaire', cs: 'Microsoft Solitaire', de: 'Microsoft Solitaire' } },
  { id: 'mixedreality', appName: 'Microsoft.MixedReality.Portal', displayName: { en: 'Mixed Reality Portal', cs: 'Mixed Reality Portál', de: 'Mixed-Reality-Portal' }, description: { en: 'Mixed reality portal', cs: 'Portál smíšené reality', de: 'Portal für gemischte Realität' } },
  { id: 'zunevideo', appName: 'Microsoft.ZuneVideo', displayName: { en: 'Movies & TV', cs: 'Filmy a TV pořady', de: 'Filme & TV' }, description: { en: 'Movies & TV app', cs: 'Aplikace Filmy a TV', de: 'Filme-&-TV-App' } },
  { id: 'zunemusic', appName: 'Microsoft.ZuneMusic', displayName: { en: 'Groove Music / Media Player', cs: 'Groove Music / Přehrávač', de: 'Groove Music / Media Player' }, description: { en: 'Music player', cs: 'Hudební přehrávač', de: 'Musikplayer' } },
  { id: 'camera', appName: 'Microsoft.WindowsCamera', displayName: { en: 'Camera', cs: 'Kamera', de: 'Kamera' }, description: { en: 'Windows Camera app', cs: 'Aplikace Kamera', de: 'Windows-Kamera-App' } },
  { id: 'people', appName: 'Microsoft.People', displayName: { en: 'People', cs: 'Kontakty', de: 'Kontakte' }, description: { en: 'People / Contacts app', cs: 'Aplikace Lidé / Kontakty', de: 'Personen-/Kontakte-App' } },
  { id: 'skype', appName: 'Microsoft.SkypeApp', displayName: { en: 'Skype', cs: 'Skype', de: 'Skype' }, description: { en: 'Video calling app', cs: 'Aplikace pro videohovory', de: 'Videoanruf-App' } },
  { id: 'tips', appName: 'Microsoft.Getstarted', displayName: { en: 'Tips', cs: 'Tipy', de: 'Tipps' }, description: { en: 'Windows tips collection', cs: 'Sbírka tipů pro Windows', de: 'Windows-Tipps-Sammlung' } },
];

// --- Software winget catalog ---
export const SOFTWARE_CATALOG: Omit<SoftwarePackage, 'enabled'>[] = [
  { id: 'chrome', wingetId: 'Google.Chrome', name: { en: 'Google Chrome', cs: 'Google Chrome', de: 'Google Chrome' }, category: 'browsers', description: { en: 'Fast and secure web browser', cs: 'Rychlý a bezpečný prohlížeč', de: 'Schneller und sicherer Webbrowser' } },
  { id: 'firefox', wingetId: 'Mozilla.Firefox', name: { en: 'Mozilla Firefox', cs: 'Mozilla Firefox', de: 'Mozilla Firefox' }, category: 'browsers', description: { en: 'Privacy-focused browser', cs: 'Prohlížeč zaměřený na soukromí', de: 'Datenschutzorientierter Browser' } },
  { id: 'brave', wingetId: 'Brave.Brave', name: { en: 'Brave Browser', cs: 'Brave Browser', de: 'Brave Browser' }, category: 'browsers', description: { en: 'Privacy browser with built-in adblock', cs: 'Prohlížeč s vestavěnou blokací reklam', de: 'Datenschutz-Browser mit integriertem Werbeblocker' } },
  { id: 'vscode', wingetId: 'Microsoft.VisualStudioCode', name: { en: 'Visual Studio Code', cs: 'Visual Studio Code', de: 'Visual Studio Code' }, category: 'development', description: { en: 'Code editor by Microsoft', cs: 'Editor kódu od Microsoftu', de: 'Code-Editor von Microsoft' } },
  { id: 'notepadpp', wingetId: 'Notepad++.Notepad++', name: { en: 'Notepad++', cs: 'Notepad++', de: 'Notepad++' }, category: 'development', description: { en: 'Advanced text editor', cs: 'Pokročilý textový editor', de: 'Erweiterter Texteditor' } },
  { id: 'git', wingetId: 'Git.Git', name: { en: 'Git', cs: 'Git', de: 'Git' }, category: 'development', description: { en: 'Distributed version control', cs: 'Distribuovaný systém správy verzí', de: 'Verteiltes Versionskontrollsystem' } },
  { id: '7zip', wingetId: '7zip.7zip', name: { en: '7-Zip', cs: '7-Zip', de: '7-Zip' }, category: 'utilities', description: { en: 'File archiver', cs: 'Archivátor souborů', de: 'Dateiarchivierer' } },
  { id: 'winrar', wingetId: 'RARLab.WinRAR', name: { en: 'WinRAR', cs: 'WinRAR', de: 'WinRAR' }, category: 'utilities', description: { en: 'Archive manager', cs: 'Správce archivů', de: 'Archivmanager' } },
  { id: 'powertoys', wingetId: 'Microsoft.PowerToys', name: { en: 'PowerToys', cs: 'PowerToys', de: 'PowerToys' }, category: 'utilities', description: { en: 'Windows power utilities', cs: 'Systémové nástroje pro Windows', de: 'Systemwerkzeuge für Windows' } },
  { id: 'discord', wingetId: 'Discord.Discord', name: { en: 'Discord', cs: 'Discord', de: 'Discord' }, category: 'communication', description: { en: 'Voice & text chat for gamers', cs: 'Hlasový a textový chat pro hráče', de: 'Sprach- und Textchat für Gamer' } },
  { id: 'spotify', wingetId: 'Spotify.Spotify', name: { en: 'Spotify', cs: 'Spotify', de: 'Spotify' }, category: 'multimedia', description: { en: 'Music streaming app', cs: 'Hudební streamovací služba', de: 'Musik-Streaming-Dienst' } },
  { id: 'telegram', wingetId: 'Telegram.TelegramDesktop', name: { en: 'Telegram', cs: 'Telegram', de: 'Telegram' }, category: 'communication', description: { en: 'Secure messaging app', cs: 'Bezpečná messaging aplikace', de: 'Sichere Messaging-App' } },
  { id: 'vlc', wingetId: 'VideoLAN.VLC', name: { en: 'VLC Media Player', cs: 'VLC Media Player', de: 'VLC Media Player' }, category: 'multimedia', description: { en: 'Universal media player', cs: 'Univerzální přehrávač médií', de: 'Universeller Mediaplayer' } },
  { id: 'obs', wingetId: 'OBSProject.OBSStudio', name: { en: 'OBS Studio', cs: 'OBS Studio', de: 'OBS Studio' }, category: 'multimedia', description: { en: 'Streaming & recording', cs: 'Streamování a nahrávání', de: 'Streaming & Aufnahme' } },
  { id: 'steam', wingetId: 'Valve.Steam', name: { en: 'Steam', cs: 'Steam', de: 'Steam' }, category: 'games', description: { en: 'Gaming platform', cs: 'Herní platforma', de: 'Spieleplattform' } },
];

function extractAppName(line: string): string | null {
  const m = line.match(/\*([A-Za-z0-9._+\- ]+)\*/);
  return m ? m[1].trim() : null;
}

export const TWEAK_DEFS: Omit<SystemTweak, 'enabled'>[] = [
  { id: 'disable-telemetry', label: { en: 'Disable Telemetry & Data Collection', cs: 'Zakázat telemetrii a sběr dat', de: 'Telemetrie & Datenerfassung deaktivieren' }, description: { en: 'Stops Windows from sending diagnostic and usage data to Microsoft.', cs: 'Zastaví odesílání diagnostických a uživatelských dat společnosti Microsoft.', de: 'Verhindert, dass Windows Diagnose- und Nutzungsdaten an Microsoft sendet.' }, category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection" /v AllowTelemetry /t REG_DWORD /d 0 /f' },
  { id: 'disable-ad-id', label: { en: 'Disable Advertising ID', cs: 'Zakázat reklamní ID', de: 'Werbe-ID deaktivieren' }, description: { en: 'Disable advertising ID tracking', cs: 'Zakázat sledování reklamním ID', de: 'Deaktiviert die Nachverfolgung durch die Werbe-ID' }, category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo" /v Enabled /t REG_DWORD /d 0 /f' },
  { id: 'disable-lock-tips', label: { en: 'Disable Lock Screen Tips', cs: 'Zakázat tipy na zamykací obrazovce', de: 'Sperrbildschirmtipps deaktivieren' }, description: { en: 'Disable diagnostic data tips on lock screen', cs: 'Zakázat tipy s diagnostickými daty na zamykací obrazovce', de: 'Deaktiviert Diagnosedatentipps auf dem Sperrbildschirm' }, category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager" /v SubscribedContent-338387Enabled /t REG_DWORD /d 0 /f' },
  { id: 'disable-bing-search', label: { en: 'Disable Bing Search in Start', cs: 'Zakázat Bing vyhledávání v nabídce Start', de: 'Bing-Suche im Startmenü deaktivieren' }, description: { en: 'Disable Bing search integration in Start menu', cs: 'Zakázat integraci Bing vyhledávání v nabídce Start', de: 'Deaktiviert die Bing-Suche im Startmenü' }, category: 'privacy', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Policies\\Microsoft\\Windows\\Explorer" /v DisableSearchBoxSuggestions /t REG_DWORD /d 1 /f' },
  { id: 'classic-context-menu', label: { en: 'Classic Context Menu (Win11)', cs: 'Klasická kontextová nabídka (Win11)', de: 'Klassisches Kontextmenü (Win11)' }, description: { en: 'Restore full right-click context menu in Windows 11', cs: 'Obnovit plnou kontextovou nabídku ve Windows 11', de: 'Stellt das vollständige Rechtsklick-Kontextmenü in Windows 11 wieder her' }, category: 'ui', powershellCommand: '', regCommand: 'reg.exe add "HKCU\\Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32" /f /ve' },
  { id: 'show-file-extensions', label: { en: 'Show File Extensions', cs: 'Zobrazit přípony souborů', de: 'Dateierweiterungen anzeigen' }, description: { en: 'Display known file type extensions in Explorer', cs: 'Zobrazit přípony známých typů souborů v Průzkumníkovi', de: 'Zeigt Erweiterungen bekannter Dateitypen im Explorer an' }, category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v HideFileExt /t REG_DWORD /d 0 /f' },
  { id: 'show-hidden-files', label: { en: 'Show Hidden & System Files', cs: 'Zobrazit skryté a systémové soubory', de: 'Versteckte & Systemdateien anzeigen' }, description: { en: 'Display hidden and system-protected files in Explorer', cs: 'Zobrazit skryté a systémem chráněné soubory v Průzkumníkovi', de: 'Zeigt versteckte und systemgeschützte Dateien im Explorer an' }, category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v Hidden /t REG_DWORD /d 1 /f' },
  { id: 'hide-widgets', label: { en: 'Hide Widgets Icon on Taskbar', cs: 'Skrýt ikonu Widgetů na hlavním panelu', de: 'Widgets-Symbol in der Taskleiste ausblenden' }, description: { en: 'Hide the widgets button from the taskbar', cs: 'Skrýt tlačítko widgetů z hlavního panelu', de: 'Blendet die Widgets-Schaltfläche aus der Taskleiste aus' }, category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v TaskbarDa /t REG_DWORD /d 0 /f' },
  { id: 'hide-search-chat', label: { en: 'Hide Search / Chat Icon', cs: 'Skrýt ikonu hledání / chatu', de: 'Such-/Chat-Symbol ausblenden' }, description: { en: 'Hide the search box or chat icon on taskbar', cs: 'Skrýt vyhledávací pole nebo ikonu chatu na hlavním panelu', de: 'Blendet das Suchfeld oder Chat-Symbol in der Taskleiste aus' }, category: 'ui', powershellCommand: '', regCommand: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Search" /v SearchboxTaskbarMode /t REG_DWORD /d 0 /f' },
  { id: 'disable-hibernate', label: { en: 'Disable Hibernation', cs: 'Zakázat hibernate', de: 'Ruhezustand deaktivieren' }, description: { en: 'Turn off hibernation and delete hiberfil.sys', cs: 'Vypnout hibernaci a smazat soubor hiberfil.sys', de: 'Ruhezustand deaktivieren und hiberfil.sys löschen' }, category: 'performance', powershellCommand: 'powercfg.exe /hibernate off', regCommand: 'powercfg.exe /hibernate off' },
  { id: 'enable-long-paths', label: { en: 'Enable Long Paths (>260 chars)', cs: 'Povolit dlouhé cesty (>260 znaků)', de: 'Lange Pfade aktivieren (>260 Zeichen)' }, description: { en: 'Allow file paths longer than 260 characters', cs: 'Povolit cesty delší než 260 znaků', de: 'Ermöglicht Dateipfade mit mehr als 260 Zeichen' }, category: 'performance', powershellCommand: '', regCommand: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem" /v LongPathsEnabled /t REG_DWORD /d 1 /f' },
  { id: 'disable-sticky-keys', label: { en: 'Disable Sticky Keys', cs: 'Zakázat Sticky Keys', de: 'StickyKeys deaktivieren' }, description: { en: 'Disable the popup prompt on 5x Shift press', cs: 'Zakázat vyskakovací okno při 5× stisknutí Shiftu', de: 'Deaktiviert die Popup-Abfrage bei 5-maligem Drücken der Umschalttaste' }, category: 'performance', powershellCommand: '', regCommand: 'reg add "HKCU\\Control Panel\\Accessibility\\StickyKeys" /v Flags /t REG_SZ /d "506" /f' },
  { id: 'skip-login-animation', label: { en: 'Skip First-Login Animation', cs: 'Přeskočit animaci prvního přihlášení', de: 'Erste-Anmelde-Animation überspringen' }, description: { en: 'Skip the "We are preparing your PC" animation on first login', cs: 'Přeskočit animaci „Připravujeme váš počítač" při prvním přihlášení', de: 'Überspringt die „Wir bereiten Ihren PC vor\"-Animation bei der ersten Anmeldung' }, category: 'performance', powershellCommand: '', regCommand: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System" /v EnableFirstLogonAnimation /t REG_DWORD /d 0 /f' },
  { id: 'disable-fast-startup', label: { en: 'Disable Fast Startup', cs: 'Zakázat Rychlé spuštění (Fast Startup)', de: 'Schnellstart deaktivieren' }, description: { en: 'Disables Windows Fast Startup to prevent boot loops, black screens, or driver initialization failures during a cold boot.', cs: 'Vypne funkci Rychlé spuštění, čímž předchází zasekávání při startu PC, černým obrazovkám nebo chybám inicializace ovladačů hardwaru.', de: 'Deaktiviert den Windows-Schnellstart, um Boot-Schleifen, Blackscreens oder Fehler bei der Treiberinitialisierung beim Kaltstart zu verhindern.' }, category: 'performance', powershellCommand: '', regCommand: 'reg.exe add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power" /v HiberbootEnabled /t REG_DWORD /d 0 /f' },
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
        debloatItems.push({
          id: cat ? cat.id : `app-${debloatItems.length}`,
          appName,
          displayName: cat?.displayName || { en: appName, cs: appName, de: appName },
          description: cat?.description || { en: 'Windows App Package', cs: 'Balíček aplikace Windows', de: 'Windows-App-Paket' },
          enabled: !line.trim().startsWith('#'),
          originalLine: line,
          lineIndex: i,
        });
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
