import type { Language } from '@/lib/types';
import en from './en.json';
import cs from './cs.json';
import de from './de.json';

const dictionaries = { en, cs, de } as const;

function getNested(obj: Record<string, unknown>, path: string): unknown {
  if (path in obj) return obj[path];
  let current: unknown = obj;
  for (const part of path.split('.')) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return current;
}

export function translate(key: string, lang: Language, params?: Record<string, string>): string {
  const dict = dictionaries[lang];
  let val = getNested(dict, key);
  if (typeof val !== 'string') {
    val = getNested(dictionaries.en, key);
    if (typeof val !== 'string') return key;
  }
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      val = (val as string).replace(`{{${k}}}`, v);
    }
  }
  return val as string;
}

export type { Language };
