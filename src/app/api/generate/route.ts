import { NextRequest, NextResponse } from 'next/server';
import { reconstructXML, generateBlankUnattend } from '@/lib/reconstructor';
import {
  ParsedData, UserAccount, DebloatItem, GeneralSettings,
  LocalizationSettings, DiskConfig, WindowsEdition, GeneralNetworkSecurity,
  SystemTweak, SoftwarePackage, AdvancedNetwork, UXDeepTweaks, OEMBranding, PresetMode,
} from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { createMode, preset, parsedData, general, users, debloat, customScripts,
      localization, diskConfig, windowsEdition, networkSecurity,
      systemTweaks, softwarePackages, advancedNetwork, uxDeepTweaks, oemBranding } = body as {
      createMode?: boolean; preset?: PresetMode; parsedData: ParsedData; general: GeneralSettings; users: UserAccount[];
      debloat: DebloatItem[]; customScripts: string;
      localization: LocalizationSettings; diskConfig: DiskConfig;
      windowsEdition: WindowsEdition; networkSecurity: GeneralNetworkSecurity;
      systemTweaks: SystemTweak[]; softwarePackages: SoftwarePackage[];
      advancedNetwork: AdvancedNetwork; uxDeepTweaks: UXDeepTweaks; oemBranding: OEMBranding;
    };

    let xml: string;
    if (createMode) {
      xml = generateBlankUnattend(general, users, debloat, customScripts,
        localization, diskConfig, windowsEdition, networkSecurity, systemTweaks,
        softwarePackages, advancedNetwork, uxDeepTweaks, oemBranding, preset);
    } else {
      if (!parsedData) {
        return NextResponse.json({ error: 'Missing parsed data' }, { status: 400 });
      }
      xml = reconstructXML(parsedData, general, users, debloat, customScripts,
        localization, diskConfig, windowsEdition, networkSecurity, systemTweaks,
        softwarePackages, advancedNetwork, uxDeepTweaks, oemBranding, preset);
    }

    const filename = parsedData?.filename || 'autounattend.xml';
    const encodedFilename = encodeURIComponent(filename);

    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: `Failed to generate XML: ${message}` }, { status: 500 });
  }
}
