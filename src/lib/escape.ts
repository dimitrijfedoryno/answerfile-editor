export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const LOCALE_NAMES: Record<string, string> = {
  'cs-CZ': 'Čeština (CZ)',
  'en-US': 'English (US)',
  'de-DE': 'Deutsch (DE)',
  'fr-FR': 'Français (FR)',
  'es-ES': 'Español (ES)',
  'it-IT': 'Italiano (IT)',
  'pl-PL': 'Polski (PL)',
  'pt-BR': 'Português (BR)',
  'ru-RU': 'Русский (RU)',
  'ja-JP': '日本語 (JP)',
  'ko-KR': '한국어 (KR)',
  'zh-CN': '中文 (CN)',
  'nl-NL': 'Nederlands (NL)',
  'sv-SE': 'Svenska (SE)',
  'da-DK': 'Dansk (DK)',
  'fi-FI': 'Suomi (FI)',
  'nb-NO': 'Norsk (NO)',
  'tr-TR': 'Türkçe (TR)',
};

export const LOCALE_MAP: Record<string, string> = {
  'cs-CZ': '0405:00000405',
  'en-US': '0409:00000409',
  'de-DE': '0407:00000407',
  'fr-FR': '040C:0000040C',
  'es-ES': '040A:0000040A',
  'it-IT': '0410:00000410',
  'pl-PL': '0415:00000415',
  'pt-BR': '0416:00000416',
  'ru-RU': '0419:00000419',
  'ja-JP': '0411:00000411',
  'ko-KR': '0412:00000412',
  'zh-CN': '0804:00000804',
  'nl-NL': '0413:00000413',
  'sv-SE': '041D:0000041D',
  'da-DK': '0406:00000406',
  'fi-FI': '040B:0000040B',
  'nb-NO': '0414:00000414',
  'tr-TR': '041F:0000041F',
};

const LOCALE_REVERSE: Record<string, string> = {};

for (const [key, val] of Object.entries(LOCALE_MAP)) {
  LOCALE_REVERSE[val] = key;
}

export function localeToInputLocale(locale: string): string {
  return LOCALE_MAP[locale] || '0409:00000409';
}

export function inputLocaleToLocale(inputLocale: string): string {
  return LOCALE_REVERSE[inputLocale] || 'en-US';
}
