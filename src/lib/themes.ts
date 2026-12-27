export type ThemeId = 'velvet' | 'solar' | 'prism' | 'electric' | 'champagne';
export type ParticleStyle = 'sparkles' | 'hearts' | 'orbs' | 'ribbons';
export type MotionIntensity = 'chill' | 'vibrant' | 'overdrive';
export type GameMode = 'freeplay' | 'rush' | 'rhythm';

export interface MoodTheme {
  id: ThemeId;
  name: string;
  swatch: string;
  bgDeep: string;
  bgPlum: string;
  bgGlow: string;
  cardBg: string;
  cardBorder: string;
  primary: string;
  secondary: string;
  gold: string;
  ruby: string;
  violet: string;
  text: string;
  muted: string;
  orbColors: [string, string, string, string];
  particlePalette: string[];
  chordFreqs: number[]; // Base Hz scale for pentatonic synth
}

export const MOOD_THEMES: Record<ThemeId, MoodTheme> = {
  velvet: {
    id: 'velvet',
    name: 'Velvet Rose',
    swatch: 'linear-gradient(135deg, #ff4f9a, #ffd166, #9b22d8)',
    bgDeep: '#120616',
    bgPlum: '#240b2c',
    bgGlow: '#3d0f3f',
    cardBg: 'rgba(34, 12, 42, 0.72)',
    cardBorder: 'rgba(255, 110, 165, 0.28)',
    primary: '#ff4f9a',
    secondary: '#ff7ab8',
    gold: '#ffd166',
    ruby: '#c9184a',
    violet: '#9b22d8',
    text: '#fff5fa',
    muted: '#cfa9c2',
    orbColors: ['#ff2e88', '#ffb703', '#9b22d8', '#ff6b6b'],
    particlePalette: ['#ff4f9a', '#ff7ab8', '#ffd166', '#f472b6', '#c084fc', '#ff6b6b', '#fff5fa'],
    chordFreqs: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99],
  },
  solar: {
    id: 'solar',
    name: 'Solar Flare',
    swatch: 'linear-gradient(135deg, #ff5d5d, #ffb703, #ff8fab)',
    bgDeep: '#19080c',
    bgPlum: '#2d1016',
    bgGlow: '#521b1e',
    cardBg: 'rgba(42, 14, 18, 0.72)',
    cardBorder: 'rgba(255, 166, 95, 0.28)',
    primary: '#ff6b4a',
    secondary: '#ff9e64',
    gold: '#ffd166',
    ruby: '#e63946',
    violet: '#ff4d8d',
    text: '#fff8f2',
    muted: '#d9b4a8',
    orbColors: ['#ff5d5d', '#ffb703', '#ff7a00', '#e6398f'],
    particlePalette: ['#ff6b4a', '#ffd166', '#ff9e64', '#ff4d8d', '#ffbe0b', '#fff1d6'],
    chordFreqs: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0],
  },
  prism: {
    id: 'prism',
    name: 'Prism Orchid',
    swatch: 'linear-gradient(135deg, #a855f7, #ec4899, #38bdf8)',
    bgDeep: '#0f081e',
    bgPlum: '#1c1136',
    bgGlow: '#32185c',
    cardBg: 'rgba(26, 15, 50, 0.72)',
    cardBorder: 'rgba(182, 130, 255, 0.28)',
    primary: '#c084fc',
    secondary: '#f472b6',
    gold: '#fde047',
    ruby: '#db2777',
    violet: '#7c3aed',
    text: '#faf5ff',
    muted: '#c4b5dc',
    orbColors: ['#a855f7', '#ec4899', '#38bdf8', '#f59e0b'],
    particlePalette: ['#c084fc', '#f472b6', '#38bdf8', '#fde047', '#a855f7', '#ffffff'],
    chordFreqs: [246.94, 277.18, 329.63, 369.99, 440.0, 493.88, 554.37, 659.25, 739.99],
  },
  electric: {
    id: 'electric',
    name: 'Berry Electric',
    swatch: 'linear-gradient(135deg, #ff2e88, #2dd4bf, #a855f7)',
    bgDeep: '#090b1a',
    bgPlum: '#161130',
    bgGlow: '#2b1347',
    cardBg: 'rgba(18, 16, 42, 0.72)',
    cardBorder: 'rgba(45, 212, 191, 0.26)',
    primary: '#ff3d8d',
    secondary: '#2dd4bf',
    gold: '#ffd166',
    ruby: '#e11d48',
    violet: '#8b5cf6',
    text: '#f5fbff',
    muted: '#b3b9d8',
    orbColors: ['#ff2e88', '#14b8a6', '#8b5cf6', '#fbbf24'],
    particlePalette: ['#ff3d8d', '#2dd4bf', '#ffd166', '#a78bfa', '#fb7185', '#ffffff'],
    chordFreqs: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 698.46, 783.99],
  },
  champagne: {
    id: 'champagne',
    name: 'Golden Hour',
    swatch: 'linear-gradient(135deg, #ffd166, #ff8fab, #b56576)',
    bgDeep: '#160d14',
    bgPlum: '#291724',
    bgGlow: '#462335',
    cardBg: 'rgba(38, 22, 32, 0.74)',
    cardBorder: 'rgba(255, 209, 102, 0.3)',
    primary: '#ffd166',
    secondary: '#ff8fab',
    gold: '#ffe599',
    ruby: '#c94c6f',
    violet: '#a8648f',
    text: '#fffaf0',
    muted: '#d8bfc4',
    orbColors: ['#ffd166', '#ff8fab', '#e07a5f', '#b56576'],
    particlePalette: ['#ffd166', '#ffe599', '#ff8fab', '#f4a261', '#fff5fa', '#e9c46a'],
    chordFreqs: [220.0, 246.94, 277.18, 329.63, 369.99, 440.0, 493.88, 554.37, 659.25],
  },
};

export const THEME_LIST: MoodTheme[] = Object.values(MOOD_THEMES);

export const PARTICLE_STYLES: { id: ParticleStyle; label: string }[] = [
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'hearts', label: 'Hearts' },
  { id: 'orbs', label: 'Bokeh' },
  { id: 'ribbons', label: 'Ribbons' },
];

export const MOTION_LEVELS: { id: MotionIntensity; label: string; multiplier: number }[] = [
  { id: 'chill', label: 'Chill', multiplier: 0.65 },
  { id: 'vibrant', label: 'Vibrant', multiplier: 1.0 },
  { id: 'overdrive', label: 'Overdrive', multiplier: 1.55 },
];

export const PLAYFUL_PHRASES = [
  'Iconic',
  'Electric',
  'Pure Gold',
  'Flawless',
  'Radiant',
  'Effortless',
  'Magnetic',
  'Velvet Smooth',
  'On Fire',
  'Main Character',
  'Unstoppable',
  'Sparkling',
  'Luminous',
  'Obsessed',
];

export const FEVER_PHRASES = [
  'Fever Mode',
  'Overdrive',
  'Supernova',
  'Showstopper',
  'Legend',
];

export interface MilestoneDef {
  id: string;
  title: string;
  requirement: string;
  check: (stats: PersistentStats, sessionCombo: number) => boolean;
}

export interface PersistentStats {
  totalTaps: number;
  bestFreeplayStreak: number;
  bestRushScore: number;
  bestRhythmScore: number;
  bestRhythmStreak: number;
  unlockedMilestones: string[];
}

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first_spark',
    title: 'First Spark',
    requirement: 'Make your first tap',
    check: (s) => s.totalTaps >= 1,
  },
  {
    id: 'combo_10',
    title: 'Warming Up',
    requirement: 'Reach a 10x combo',
    check: (s, c) => c >= 10 || s.bestFreeplayStreak >= 10 || s.bestRhythmStreak >= 10,
  },
  {
    id: 'fever_lit',
    title: 'Fever Ignited',
    requirement: 'Hit a 15x streak',
    check: (s, c) => c >= 15 || s.bestFreeplayStreak >= 15 || s.bestRhythmStreak >= 15,
  },
  {
    id: 'century',
    title: 'Century Club',
    requirement: '100 lifetime taps',
    check: (s) => s.totalTaps >= 100,
  },
  {
    id: 'rush_pro',
    title: 'Blitz Runner',
    requirement: 'Score 40+ in Spark Rush',
    check: (s) => s.bestRushScore >= 40,
  },
  {
    id: 'rhythm_ace',
    title: 'In The Pocket',
    requirement: 'Score 1,000+ in Rhythm',
    check: (s) => s.bestRhythmScore >= 1000,
  },
];

export const DEFAULT_STATS: PersistentStats = {
  totalTaps: 0,
  bestFreeplayStreak: 0,
  bestRushScore: 0,
  bestRhythmScore: 0,
  bestRhythmStreak: 0,
  unlockedMilestones: [],
};

const STORAGE_KEY = 'idtapthat_stats_v1';

export function loadStats(): PersistentStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<PersistentStats>;
    return {
      totalTaps: typeof parsed.totalTaps === 'number' ? parsed.totalTaps : 0,
      bestFreeplayStreak: typeof parsed.bestFreeplayStreak === 'number' ? parsed.bestFreeplayStreak : 0,
      bestRushScore: typeof parsed.bestRushScore === 'number' ? parsed.bestRushScore : 0,
      bestRhythmScore: typeof parsed.bestRhythmScore === 'number' ? parsed.bestRhythmScore : 0,
      bestRhythmStreak: typeof parsed.bestRhythmStreak === 'number' ? parsed.bestRhythmStreak : 0,
      unlockedMilestones: Array.isArray(parsed.unlockedMilestones) ? parsed.unlockedMilestones : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: PersistentStats): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
