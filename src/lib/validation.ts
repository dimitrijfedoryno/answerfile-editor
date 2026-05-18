export interface ValidationMessage {
  type: 'error' | 'warning' | 'info';
  message: string;
}

export function validateState(state: {
  preset: string;
  users: { name: string }[];
  diskConfig: { mode: string };
  softwarePackages: { enabled: boolean }[];
  networkSecurity: { disableDefender: boolean };
}): ValidationMessage[] {
  const messages: ValidationMessage[] = [];

  if (state.preset === 'default' && state.users.length === 0) {
    messages.push({
      type: 'error',
      message: 'At least one user account required for the default preset',
    });
  }
  if (state.preset === 'default' && state.users.some((u) => !u.name.trim())) {
    messages.push({
      type: 'error',
      message: 'All users must have a non-empty name for the default preset',
    });
  }
  if (state.diskConfig.mode === 'auto') {
    messages.push({
      type: 'warning',
      message: 'Disk will be formatted — all existing data will be lost',
    });
  }
  if (state.softwarePackages.some((p) => p.enabled) && state.networkSecurity.disableDefender) {
    messages.push({
      type: 'info',
      message: 'Defender is disabled but winget packages selected — downloads may be blocked',
    });
  }

  return messages;
}
