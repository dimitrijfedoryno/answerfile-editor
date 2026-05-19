'use client';

import { useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { translate } from '@/lib/locales';
import type { Language, LocaleString } from '@/lib/types';

export function useTranslation() {
  const { state } = useApp();
  const lang: Language = state.language;

  const t = useCallback(
    (key: string, params?: Record<string, string>) => translate(key, lang, params),
    [lang],
  );

  const localeLabel = useCallback(
    (s: LocaleString | string): string => {
      if (typeof s === 'string') return s;
      return s[lang] || s.en;
    },
    [lang],
  );

  return { t, lang, localeLabel };
}
