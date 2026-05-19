import { translate } from '@/lib/locales';
import type { Language } from '@/lib/types';

export interface ValidationMessage {
  type: 'error' | 'warning' | 'info';
  message: string;
}

export function validateState(
  state: { preset: string; users: { name: string }[]; diskConfig: { mode: string }; softwarePackages: { enabled: boolean }[]; networkSecurity: { disableDefender: boolean } },
  lang: Language = 'en',
): ValidationMessage[] {
  const messages: ValidationMessage[] = [];
  const t = (key: string) => translate(`validation.${key}`, lang);

  if (state.preset === 'default' && state.users.length === 0) {
    messages.push({ type: 'error', message: t('noUsers') });
  }
  if (state.preset === 'default' && state.users.some((u) => !u.name.trim())) {
    messages.push({ type: 'error', message: t('emptyUser') });
  }
  if (state.diskConfig.mode === 'auto') {
    messages.push({ type: 'warning', message: t('diskWipe') });
  }
  if (state.softwarePackages.some((p) => p.enabled) && state.networkSecurity.disableDefender) {
    messages.push({ type: 'info', message: t('defenderBlock') });
  }

  return messages;
}
