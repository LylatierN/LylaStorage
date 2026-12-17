// How the code looks: settings, presets, and their localStorage persistence.

export type EcLevel = 'L' | 'M' | 'Q' | 'H';

export interface Settings {
  fgColor: string;
  bgColor: string;
  eyeColor: string;
  eyeColorEnabled: boolean;
  transparent: boolean;
  ecLevel: EcLevel;
  size: number;
  margin: number;
}

export const DEFAULT_SETTINGS: Settings = {
  fgColor: '#000000',
  bgColor: '#ffffff',
  eyeColor: '#000000',
  eyeColorEnabled: false,
  transparent: false,
  ecLevel: 'M',
  size: 256,
  margin: 4,
};

export const PRESETS = [
  { fg: '#000000', bg: '#ffffff', title: 'Black/White' },
  { fg: '#1a1a2e', bg: '#e8e8f5', title: 'Navy' },
  { fg: '#1b4332', bg: '#d8f3dc', title: 'Forest' },
  { fg: '#6b2d8b', bg: '#f3e8fb', title: 'Plum' },
  { fg: '#9b2226', bg: '#fdf0f0', title: 'Brick' },
];

const STORAGE_KEY = 'qrgen_state';

/** Saved settings, keeping only usable values. Merge over the defaults. */
export function loadSettings(): Partial<Settings> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...(saved.fgColor && { fgColor: saved.fgColor }),
      ...(saved.bgColor && { bgColor: saved.bgColor }),
      ...(saved.eyeColor && { eyeColor: saved.eyeColor }),
      ...(typeof saved.eyeColorEnabled === 'boolean' && { eyeColorEnabled: saved.eyeColorEnabled }),
      ...(typeof saved.transparent === 'boolean' && { transparent: saved.transparent }),
      ...(saved.ecLevel && { ecLevel: saved.ecLevel }),
      ...(saved.size && { size: saved.size }),
      ...(saved.margin != null && { margin: saved.margin }),
    };
  } catch {
    return {};
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
}
