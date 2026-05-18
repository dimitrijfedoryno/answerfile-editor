import {
  ParsedData, DebloatItem, UserAccount, GeneralSettings, LocalizationSettings,
  DiskConfig, WindowsEdition, GeneralNetworkSecurity, SystemTweak,
  SoftwarePackage, AdvancedNetwork, UXDeepTweaks, OEMBranding, PresetMode,
} from './types';
import { escapeXml } from './escape';

function buildCDATAScript(
  rawCDATA: string, debloatItems: DebloatItem[], customScripts: string,
  general: GeneralSettings, networkSecurity: GeneralNetworkSecurity,
  systemTweaks: SystemTweak[], softwarePackages: SoftwarePackage[],
  advancedNetwork: AdvancedNetwork, ux: UXDeepTweaks, oem: OEMBranding
): string {
  const lines = rawCDATA.split(/\r?\n/);
  const debloatByIndex = new Map<number, DebloatItem>();
  const catalogDebloat: DebloatItem[] = [];
  for (const item of debloatItems) {
    if (item.lineIndex >= 0) debloatByIndex.set(item.lineIndex, item);
    else catalogDebloat.push(item);
  }
  let inCustomSection = false;
  const outputLines: string[] = [];

  // Bypass reg lines
  const bypassMap: [keyof GeneralSettings, string][] = [
    ['bypassTPMCheck', 'reg add "HKLM\\SYSTEM\\Setup\\LabConfig" /v BypassTPMCheck /t REG_DWORD /d 1 /f'],
    ['bypassSecureBootCheck', 'reg add "HKLM\\SYSTEM\\Setup\\LabConfig" /v BypassSecureBootCheck /t REG_DWORD /d 1 /f'],
    ['bypassRAMCheck', 'reg add "HKLM\\SYSTEM\\Setup\\LabConfig" /v BypassRAMCheck /t REG_DWORD /d 1 /f'],
    ['bypassStorageCheck', 'reg add "HKLM\\SYSTEM\\Setup\\LabConfig" /v BypassStorageCheck /t REG_DWORD /d 1 /f'],
    ['bypassCPUCheck', 'reg add "HKLM\\SYSTEM\\Setup\\LabConfig" /v BypassCPUCheck /t REG_DWORD /d 1 /f'],
  ];

  // Collect all extra script lines (net + tweaks + winget + OEM)
  const extraLines: string[] = [];

  for (const [key, cmd] of bypassMap) {
    if (general[key]) extraLines.push(cmd);
  }

  if (networkSecurity.disableDefender) extraLines.push('reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows Defender" /v DisableAntiSpyware /t REG_DWORD /d 1 /f');
  if (networkSecurity.disableSmartScreen) extraLines.push('reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\System" /v EnableSmartScreen /t REG_DWORD /d 0 /f');
  if (networkSecurity.enableRDP) {
    extraLines.push('reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Terminal Server" /v fDenyTSConnections /t REG_DWORD /d 0 /f');
    extraLines.push('netsh advfirewall firewall set rule group="remote desktop" new enable=Yes');
  }
  if (networkSecurity.enableICMP) extraLines.push('netsh advfirewall firewall add rule name="ICMP Allow incoming V4 echo request" protocol=icmpv4:8,any dir=in action=allow');
  for (const t of systemTweaks) if (t.enabled) extraLines.push(t.regCommand || t.powershellCommand);

  if (advancedNetwork.disableNetBIOS) extraLines.push('reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\NetBT\\Parameters\\Interfaces" /t REG_DWORD /v NetbiosOptions /d 2 /f');
  if (advancedNetwork.disableIPv6) extraLines.push('reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip6\\Parameters" /v DisabledComponents /t REG_DWORD /d 255 /f');
  if (advancedNetwork.disableSMBv1) extraLines.push('Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart');

  if (ux.powerScheme === 'ultimate-performance') {
    extraLines.push('powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61');
    extraLines.push('powercfg /setactive e9a42b02-d5df-448d-aa00-03f14749eb61');
  } else if (ux.powerScheme === 'high-performance') {
    extraLines.push('powercfg /setactive SCHEME_MIN');
  }
  if (ux.classicContextMenu) extraLines.push('reg.exe add "HKCU\\Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32" /f /ve');
  if (ux.disableStickyKeys) extraLines.push('reg add "HKCU\\Control Panel\\Accessibility\\StickyKeys" /v Flags /t REG_SZ /d "510" /f');

  for (const pkg of softwarePackages) {
    if (pkg.enabled) extraLines.push(`winget install --id ${pkg.wingetId} --silent --accept-source-agreements --accept-package-agreements`);
  }

  if (oem.wallpaperUrl) {
    extraLines.push('mkdir C:\\Windows\\web\\wallpaper -Force');
    extraLines.push(`Invoke-WebRequest -Uri "${oem.wallpaperUrl}" -OutFile "C:\\Windows\\web\\wallpaper\\custom.jpg"`);
    extraLines.push('reg add "HKCU\\Control Panel\\Desktop" /v Wallpaper /t REG_SZ /d "C:\\Windows\\web\\wallpaper\\custom.jpg" /f');
    extraLines.push('reg add "HKCU\\Control Panel\\Desktop" /v WallpaperStyle /t REG_SZ /d 10 /f');
  }

  let extraInserted = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#\s*Start here/i.test(line.trim())) { inCustomSection = true; outputLines.push(line); continue; }
    if (/^#\s*End here/i.test(line.trim())) { outputLines.push(line); inCustomSection = false; continue; }
    if (inCustomSection) continue;

    if (!extraInserted && /Remove-Appx|reg\s+add|powercfg|Set-ItemProperty|winget|Disable-WindowsOptionalFeature/i.test(line)) {
      if (extraLines.length) {
        outputLines.push('', '# UnattendForge Generated Tweaks');
        for (const el of extraLines) outputLines.push(el);
        outputLines.push('');
      }
      extraInserted = true;
    }

    if (debloatByIndex.has(i)) {
      const item = debloatByIndex.get(i)!;
      outputLines.push(item.enabled ? item.originalLine.replace(/^#\s*/, '') : item.originalLine.trim().startsWith('#') ? item.originalLine : `# ${item.originalLine}`);
    } else {
      outputLines.push(line);
    }
  }

  if (!extraInserted && extraLines.length) {
    outputLines.push('', '# UnattendForge Generated Tweaks');
    for (const el of extraLines) outputLines.push(el);
  }

  const freshDebloatCmds = catalogDebloat
    .filter((d) => d.enabled)
    .map((d) => `Get-AppxPackage -AllUsers -Name "*${d.appName}*" | Remove-AppxPackage -AllUsers`);
  if (freshDebloatCmds.length) {
    outputLines.push('', '# Remove bloatware packages');
    for (const cmd of freshDebloatCmds) outputLines.push(cmd);
  }

  if (customScripts.trim()) {
    outputLines.push('', '# Start here', customScripts.trim(), '# End here');
  }

  return outputLines.join('\r\n');
}

function buildLocalizationXML(loc: LocalizationSettings): string {
  const a = 'name="Microsoft-Windows-International-Core-WinPE" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"';
  return `            <component ${a}>
                <SetupUILanguage><UILanguage>${escapeXml(loc.setupUILanguage)}</UILanguage></SetupUILanguage>
                <InputLocale>${escapeXml(loc.inputLocale)}</InputLocale>
                <SystemLocale>${escapeXml(loc.systemLocale)}</SystemLocale>
                <UILanguage>${escapeXml(loc.uiLanguage)}</UILanguage>
                <UserLocale>${escapeXml(loc.userLocale)}</UserLocale>
            </component>`;
}

function buildDiskConfigXML(config: DiskConfig): string {
  if (config.mode === 'keep') return '';
  if (config.firmware === 'UEFI') {
    return `            <DiskConfiguration><WillShowUI>OnError</WillShowUI>
                <Disk wcm:action="add">
                    <CreatePartitions>
                        <CreatePartition wcm:action="add"><Order>1</Order><Size>100</Size><Type>EFI</Type></CreatePartition>
                        <CreatePartition wcm:action="add"><Order>2</Order><Size>16</Size><Type>MSR</Type></CreatePartition>
                        <CreatePartition wcm:action="add"><Order>3</Order><Type>Primary</Type><Extend>true</Extend></CreatePartition>
                    </CreatePartitions>
                    <ModifyPartitions>
                        <ModifyPartition wcm:action="add"><Order>1</Order><PartitionID>1</PartitionID><Label>System</Label><Format>FAT32</Format></ModifyPartition>
                        <ModifyPartition wcm:action="add"><Order>2</Order><PartitionID>3</PartitionID><Label>Windows</Label><Format>NTFS</Format></ModifyPartition>
                    </ModifyPartitions>
                    <DiskID>0</DiskID><WillWipeDisk>true</WillWipeDisk>
                </Disk></DiskConfiguration>`;
  }
  return `            <DiskConfiguration><WillShowUI>OnError</WillShowUI>
                <Disk wcm:action="add">
                    <CreatePartitions>
                        <CreatePartition wcm:action="add"><Order>1</Order><Size>100</Size><Type>Primary</Type></CreatePartition>
                        <CreatePartition wcm:action="add"><Order>2</Order><Type>Primary</Type><Extend>true</Extend></CreatePartition>
                    </CreatePartitions>
                    <ModifyPartitions>
                        <ModifyPartition wcm:action="add"><Order>1</Order><PartitionID>1</PartitionID><Label>System Reserved</Label><Format>NTFS</Format><Active>true</Active></ModifyPartition>
                        <ModifyPartition wcm:action="add"><Order>2</Order><PartitionID>2</PartitionID><Label>Windows</Label><Format>NTFS</Format></ModifyPartition>
                    </ModifyPartitions>
                    <DiskID>0</DiskID><WillWipeDisk>true</WillWipeDisk>
                </Disk></DiskConfiguration>`;
}

function buildWindowsEditionXML(ed: WindowsEdition): string {
  const p: string[] = ['            <UserData>'];
  if (ed.productKey.trim()) p.push(`                <ProductKey><Key>${escapeXml(ed.productKey.trim())}</Key></ProductKey>`);
  if (ed.autoAcceptEULA) p.push('                <AcceptEula>true</AcceptEula>');
  p.push('            </UserData>');
  p.push(`            <ImageInstall><OSImage><InstallFrom><MetaData wcm:action="add"><Key>/IMAGE/NAME</Key><Value>Windows 11 ${escapeXml(ed.edition)}</Value></MetaData></InstallFrom><InstallTo><DiskID>0</DiskID><PartitionID>${ed.productKey ? '3' : '2'}</PartitionID></InstallTo></OSImage></ImageInstall>`);
  return p.join('\n');
}

function buildUsersXML(users: UserAccount[]): string {
  if (users.length === 0) return '';
  const a = 'name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"';
  const up = users.map((u) => {
    const pwValue = u.encrypted ? btoa(u.password) : escapeXml(u.password);
    const plainText = u.encrypted ? 'false' : 'true';
    return `                <LocalAccount>
                    <Description>${escapeXml(u.name)}</Description>
                    <DisplayName>${escapeXml(u.name)}</DisplayName>
                    <Group>${escapeXml(u.group)}</Group>
                    <Name>${escapeXml(u.name)}</Name>
                    <Password><Value>${pwValue}</Value><PlainText>${plainText}</PlainText></Password>
                </LocalAccount>`;
  });
  return `            <component ${a}>
                <UserAccounts><LocalAccounts>${up.join('\n')}</LocalAccounts></UserAccounts>
                <OOBE><HideEULAPage>true</HideEULAPage><SkipMachineOOBE>true</SkipMachineOOBE></OOBE>
            </component>`;
}

function buildOEMXML(oem: OEMBranding): string {
  if (!oem.manufacturer && !oem.model && !oem.supportURL && !oem.supportHours && !oem.phone) return '';
  const a = 'name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"';
  const parts: string[] = [`            <component ${a}>`];
  if (oem.manufacturer) parts.push(`                <OEMInformation><Manufacturer>${escapeXml(oem.manufacturer)}</Manufacturer>`);
  if (oem.model) parts.push(`                <Model>${escapeXml(oem.model)}</Model>`);
  if (oem.supportURL) parts.push(`                <SupportURL>${escapeXml(oem.supportURL)}</SupportURL>`);
  if (oem.supportHours) parts.push(`                <SupportHours>${escapeXml(oem.supportHours)}</SupportHours>`);
  if (oem.phone) parts.push(`                <Phone>${escapeXml(oem.phone)}</Phone>`);
  if (parts.length > 1) parts.push('                </OEMInformation>');
  parts.push('            </component>');
  return parts.join('\n');
}

function buildTCPIPXML(net: AdvancedNetwork): string {
  if (net.ipMode === 'dhcp') return '';
  const a = 'name="Microsoft-Windows-TCPIP" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"';
  let dnsBlock = '';
  if (net.dnsPresets.length) {
    dnsBlock = '\n' + net.dnsPresets.map((d) => `                        <DNSServerSearchOrder>${escapeXml(d)}</DNSServerSearchOrder>`).join('\n');
  } else if (net.customDNS) {
    dnsBlock = `\n                        <DNSServerSearchOrder>${escapeXml(net.customDNS)}</DNSServerSearchOrder>`;
  }
  return `            <component ${a}>
                <Interfaces>
                    <Interface wcm:action="add">
                        <Ipv4Settings>
                            <DhcpEnabled>false</DhcpEnabled>
                        </Ipv4Settings>
                        <Routes>
                            <Route wcm:action="add">
                                <IpAddress>${escapeXml(net.staticIP || '192.168.1.100')}</IpAddress>
                                <SubnetMask>${escapeXml(net.subnetMask || '255.255.255.0')}</SubnetMask>
                                <Gateway>${escapeXml(net.defaultGateway || '192.168.1.1')}</Gateway>
                            </Route>
                        </Routes>
                        <UnicastIpAddresses>
                            <IpAddress wcm:action="add">${escapeXml(net.staticIP || '192.168.1.100')}</IpAddress>
                        </UnicastIpAddresses>
                        <DNSServerSearchOrder>${dnsBlock}
                        </DNSServerSearchOrder>
                    </Interface>
                </Interfaces>
            </component>`;
}

function extractRootAttrs(xml: string): string {
  const m = xml.match(/<unattend\s+([^>]*)>/i);
  return m ? m[1].trim() : 'xmlns="urn:schemas-microsoft-com:unattend"';
}

export function reconstructXML(
  parsed: ParsedData, general: GeneralSettings, users: UserAccount[],
  debloatItems: DebloatItem[], customScripts: string,
  localization: LocalizationSettings, diskConfig: DiskConfig,
  windowsEdition: WindowsEdition, networkSecurity: GeneralNetworkSecurity,
  systemTweaks: SystemTweak[], softwarePackages: SoftwarePackage[],
  advancedNetwork: AdvancedNetwork, uxDeepTweaks: UXDeepTweaks,
  oemBranding: OEMBranding, preset: PresetMode = 'default'
): string {
  const updatedCDATA = buildCDATAScript(parsed.rawCDATA, debloatItems, customScripts,
    general, networkSecurity, systemTweaks, softwarePackages, advancedNetwork, uxDeepTweaks, oemBranding);
  const rootAttrs = extractRootAttrs(parsed.nonCdataXml);
  const localizationXml = buildLocalizationXML(localization);
  const diskXml = buildDiskConfigXML(diskConfig);
  const editionXml = buildWindowsEditionXML(windowsEdition);
  const usersXml = buildUsersXML(users);
  const rdpXml = !networkSecurity.enableRDP ? '' : `            <component name="Microsoft-Windows-TerminalServices-LocalSessionManager" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
                <fDenyTSConnections>false</fDenyTSConnections>
            </component>`;
  const tcpipXml = buildTCPIPXML(advancedNetwork);
  const oemXml = buildOEMXML(oemBranding);

  const windowsPEComponents = [localizationXml, diskXml, editionXml].filter(Boolean).join('\n');
  const specializeComponents = [rdpXml, tcpipXml].filter(Boolean).join('\n');
  const oobeComponents = [usersXml, oemXml].filter(Boolean).join('\n');

  let fullXml = `<?xml version="1.0" encoding="utf-8"?>\n<unattend ${rootAttrs}>`;
  if (windowsPEComponents) fullXml += `\n    <settings pass="windowsPE">\n${windowsPEComponents}\n    </settings>`;
  if (specializeComponents) fullXml += `\n    <settings pass="specialize">\n${specializeComponents}\n    </settings>`;
  if (oobeComponents) fullXml += `\n    <settings pass="oobeSystem">\n${oobeComponents}\n    </settings>`;
  if (preset !== 'minimal') {
    fullXml += `\n    ${parsed.cdataWrapperStart}${updatedCDATA}${parsed.cdataWrapperEnd}\n`;
  }
  fullXml += '</unattend>';
  return fullXml;
}

export function generateBlankUnattend(
  general: GeneralSettings, users: UserAccount[],
  debloatItems: DebloatItem[], customScripts: string,
  localization: LocalizationSettings, diskConfig: DiskConfig,
  windowsEdition: WindowsEdition, networkSecurity: GeneralNetworkSecurity,
  systemTweaks: SystemTweak[], softwarePackages: SoftwarePackage[],
  advancedNetwork: AdvancedNetwork, uxDeepTweaks: UXDeepTweaks,
  oemBranding: OEMBranding, preset: PresetMode = 'default'
): string {
  const updatedCDATA = buildCDATAScript(
    '', debloatItems, customScripts, general, networkSecurity,
    systemTweaks, softwarePackages, advancedNetwork, uxDeepTweaks, oemBranding,
  );
  const localizationXml = buildLocalizationXML(localization);
  const diskXml = buildDiskConfigXML(diskConfig);
  const editionXml = buildWindowsEditionXML(windowsEdition);
  const usersXml = buildUsersXML(users);
  const rdpXml = !networkSecurity.enableRDP ? '' : `            <component name="Microsoft-Windows-TerminalServices-LocalSessionManager" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS">
                <fDenyTSConnections>false</fDenyTSConnections>
            </component>`;
  const tcpipXml = buildTCPIPXML(advancedNetwork);
  const oemXml = buildOEMXML(oemBranding);

  const windowsPEComponents = [localizationXml, diskXml, editionXml].filter(Boolean).join('\n');
  const specializeComponents = [rdpXml, tcpipXml].filter(Boolean).join('\n');
  const oobeComponents = [usersXml, oemXml].filter(Boolean).join('\n');

  let fullXml = '<?xml version="1.0" encoding="utf-8"?>\n<unattend xmlns="urn:schemas-microsoft-com:unattend">';
  if (windowsPEComponents) fullXml += `\n    <settings pass="windowsPE">\n${windowsPEComponents}\n    </settings>`;
  if (specializeComponents) fullXml += `\n    <settings pass="specialize">\n${specializeComponents}\n    </settings>`;
  if (oobeComponents) fullXml += `\n    <settings pass="oobeSystem">\n${oobeComponents}\n    </settings>`;
  if (preset !== 'minimal') {
    fullXml += `\n    <Extensions xmlns="http://www.windowsline.org/Unattend">\n        <File>\n            <ID>01</ID>\n            <Run>1</Run>\n            <Type>1</Type>\n            <Suffix>ps1</Suffix>\n            <Content><![CDATA[\r\n${updatedCDATA}\r\n        ]]></Content>\n        </File>\n    </Extensions>`;
  }
  fullXml += '\n</unattend>';
  return fullXml;
}
