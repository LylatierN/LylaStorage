'use client';

import { useState } from 'react';
import { parseHex } from './color';
import { DEFAULT_SETTINGS, PRESETS, type EcLevel, type Settings } from './settings';

/** Colour picker plus hex box. Half-typed hex is kept as a draft until `value` changes elsewhere. */
function ColorField({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState<{ text: string; value: string } | null>(null);
  return (
    <div className="flex gap-2">
      <input type="color" value={value} onChange={(e) => { setDraft(null); onChange(e.target.value); }} className="h-9 w-10 rounded border border-[var(--border)] cursor-pointer" />
      <input
        type="text"
        value={draft?.value === value ? draft.text : value}
        maxLength={7}
        className="flex-1 min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-sm font-mono focus:outline-none focus:border-[var(--foreground)]"
        onChange={(e) => {
          const hex = parseHex(e.target.value);
          setDraft({ text: e.target.value, value: hex ?? value });
          if (hex) onChange(hex);
        }}
      />
    </div>
  );
}

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

/** The "Options" and "Colors" sections. */
export default function SettingsPanel({ settings: s, onChange }: Props) {
  // Bumped by preset / swap / reset so the colour fields drop any half-typed hex.
  const [revision, setRevision] = useState(0);
  const replaceColors = (patch: Partial<Settings>) => {
    onChange(patch);
    setRevision((r) => r + 1);
  };

  return (
    <>
      <details className="bg-[var(--surface)] border border-[var(--border)] rounded-lg" open>
        <summary className="px-4 py-3 text-sm font-medium cursor-pointer select-none">Options</summary>
        <div className="px-4 pb-4 space-y-4">
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Error Correction</label>
            <select className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" value={s.ecLevel} onChange={(e) => onChange({ ecLevel: e.target.value as EcLevel })}>
              <option value="L">L – Low (7%)</option>
              <option value="M">M – Medium (15%)</option>
              <option value="Q">Q – Quartile (25%)</option>
              <option value="H">H – High (30%)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Size (px): {s.size}</label>
            <input type="range" min={128} max={1024} step={8} value={s.size} className="w-full" onChange={(e) => onChange({ size: +e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-[var(--muted)] mb-1">Margin (modules): {s.margin}</label>
            <input type="range" min={0} max={8} step={1} value={s.margin} className="w-full" onChange={(e) => onChange({ margin: +e.target.value })} />
          </div>
        </div>
      </details>

      <details className="bg-[var(--surface)] border border-[var(--border)] rounded-lg" open>
        <summary className="px-4 py-3 text-sm font-medium cursor-pointer select-none">Colors</summary>
        <div className="px-4 pb-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <label className="block text-xs text-[var(--muted)] mb-1">Foreground</label>
              <ColorField key={revision} value={s.fgColor} onChange={(fgColor) => onChange({ fgColor })} />
            </div>
            <button onClick={() => replaceColors({ fgColor: s.bgColor, bgColor: s.fgColor })} className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors px-2 mt-4" title="Swap colors">⇄</button>
            <div className="flex-1 min-w-0">
              <label className="block text-xs text-[var(--muted)] mb-1">Background</label>
              <ColorField key={revision} value={s.bgColor} onChange={(bgColor) => onChange({ bgColor })} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-xs text-[var(--muted)]">Corner Eyes</label>
              <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={s.eyeColorEnabled} onChange={(e) => onChange({ eyeColorEnabled: e.target.checked })} /> Custom color</label>
            </div>
            {s.eyeColorEnabled && (
              <ColorField key={revision} value={s.eyeColor} onChange={(eyeColor) => onChange({ eyeColor })} />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.transparent} onChange={(e) => onChange({ transparent: e.target.checked })} /> Transparent background
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-[var(--muted)]">Presets:</span>
            {PRESETS.map((p) => (
              <button key={p.title} title={p.title} onClick={() => replaceColors({ fgColor: p.fg, bgColor: p.bg })} className="w-6 h-6 rounded-full border border-[var(--border)] hover:scale-110 transition-transform" style={{ background: p.fg }} />
            ))}
            <button
              onClick={() => {
                const { fgColor, bgColor, eyeColor, eyeColorEnabled, transparent } = DEFAULT_SETTINGS;
                replaceColors({ fgColor, bgColor, eyeColor, eyeColorEnabled, transparent });
              }}
              className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] underline-offset-2 hover:underline transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </details>
    </>
  );
}
