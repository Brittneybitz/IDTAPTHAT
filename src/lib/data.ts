export const STORAGE_KEY = 'idtapthat_items_v4';

export const DEFAULT_ITEMS: string[] = [
  'Missionary',
  'Doggystyle',
  'Cowgirl',
  'Reverse Cowgirl',
  'Lotus',
  'Spooning',
  'Standing',
  '69',
  'Edges & Tease',
  'Blindfold',
  'Pegging',
  'Buttplay',
  'Anal',
  'Cow Roleplay',
  'Boy Cow Roleplay',
];

export const SLICE_PALETTES: [string, string][] = [
  ['#ff2e88', '#a40e4c'],
  ['#9b22d8', '#4a0e6b'],
  ['#e63946', '#800f2f'],
  ['#ff6b9d', '#b5175c'],
  ['#f59e0b', '#b45309'],
  ['#c9184a', '#590d22'],
];

export const NAMES: [string, string] = ['Andrey', 'Brittney'];

export const VIBES: string[] = [
  'Slow & Teasy',
  'Passionate',
  'Playful',
  'Take Charge',
  'Massage First',
  'Whisper Dirty',
  'Lights Dim',
  'Blindfolded',
];

export interface PantyOption {
  label: string;
  color: string | null;
  none?: boolean;
}

export const PANTIES: PantyOption[] = [
  { label: 'White', color: '#ffffff' },
  { label: 'Red', color: '#e63946' },
  { label: 'Black', color: '#1a1625' },
  { label: 'Pink', color: '#ff5ea8' },
  { label: 'Beige', color: '#e3c5a8' },
  { label: 'Grey', color: '#8d99ae' },
  { label: 'None!', color: null, none: true },
];

export interface AttireOption {
  label: string;
  key: 'clothed' | 'half' | 'naked';
}

export const ATTIRE: AttireOption[] = [
  { label: 'Clothed', key: 'clothed' },
  { label: 'Half Clothed', key: 'half' },
  { label: 'Naked', key: 'naked' },
];

export type TabId = 'wheel' | 'dice' | 'combo' | 'edit';

export interface DiceState {
  who: string;
  vibe: string;
  panties: PantyOption;
  attire: AttireOption;
}

export interface ComboState {
  wheelItem: string;
  topName: string;
  bottomName: string;
  who: string;
  vibe: string;
  panties: PantyOption;
  attire: AttireOption;
}

export function loadItems(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((v) => typeof v === 'string') && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return [...DEFAULT_ITEMS];
}

export function saveItems(items: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
