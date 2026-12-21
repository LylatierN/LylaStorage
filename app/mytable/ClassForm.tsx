'use client';

import { useRef, useState } from 'react';
import { DAYS, endAfter, MINUTE_STEP, snapTime, validate, type ClassInput, type Day } from './schedule';

const FIELD =
  'w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--foreground)]';
const LABEL = 'block text-sm font-medium space-y-1';

/** `step` limits the browser's picker; typed times, and pickers that ignore it, are rounded on leaving the field. */
function TimeField({ value, onChange, onFocus }: { value: string; onChange: (time: string) => void; onFocus?: () => void }) {
  return (
    <input
      type="time"
      min="00:00" // steps count from here; without it, from the current value
      step={MINUTE_STEP * 60}
      className={FIELD}
      value={value}
      onFocus={onFocus}
      onChange={(e) => onChange(e.target.value)}
      onBlur={(e) => {
        const snapped = snapTime(e.target.value);
        if (snapped !== value) onChange(snapped);
      }}
    />
  );
}

export default function ClassForm({ onAdd }: { onAdd: (item: ClassInput) => void }) {
  const [input, setInput] = useState<ClassInput>({ name: '', place: '', day: 'MON', start: '08:00', end: '09:00' });
  const [error, setError] = useState('');
  // End time from before the start time was edited. Working from it means a half-typed
  // start (11 PM on the way to 11 AM) doesn't leave the end time moved.
  const endBefore = useRef(input.end);

  const change = (patch: Partial<ClassInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
    setError('');
  };

  return (
    <form
      className="rounded-xl bg-[var(--surface)] p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = validate(input);
        if (problem) return setError(problem);
        onAdd({ ...input, name: input.name.trim(), place: input.place.trim() });
      }}
    >
      <div className="grid gap-4 items-end md:grid-cols-[2fr_2fr_1.2fr_2fr_auto]">
        <label className={LABEL}>
          <span>Class name</span>
          <input className={FIELD} value={input.name} onChange={(e) => change({ name: e.target.value })} />
        </label>
        <label className={LABEL}>
          <span>Place (optional)</span>
          <input className={FIELD} value={input.place} onChange={(e) => change({ place: e.target.value })} />
        </label>
        <label className={LABEL}>
          <span>Day</span>
          <select className={FIELD} value={input.day} onChange={(e) => change({ day: e.target.value as Day })}>
            {DAYS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className={LABEL}>
            <span>Start</span>
            <TimeField
              value={input.start}
              onFocus={() => { endBefore.current = input.end; }}
              onChange={(start) => change({ start, end: endAfter(start, endBefore.current) })}
            />
          </label>
          <label className={LABEL}>
            <span>End</span>
            <TimeField value={input.end} onChange={(end) => change({ end })} />
          </label>
        </div>
        <button className="rounded-lg bg-[var(--bar)] text-[var(--bar-ink)] px-5 py-2 text-sm font-bold hover:opacity-85 transition-opacity">Add class</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </form>
  );
}
