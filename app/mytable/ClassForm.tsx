'use client';

import { useEffect, useRef, useState } from 'react';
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

const NEW_CLASS: ClassInput = { name: '', place: '', day: 'MON', start: '08:00', end: '09:00' };

interface Props {
  /** The class to edit; without it the form adds a new one. Give the form a new `key` when this changes. */
  editing?: ClassInput;
  onSubmit: (item: ClassInput) => void;
  onCancel: () => void;
}

export default function ClassForm({ editing, onSubmit, onCancel }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState<ClassInput>(() => {
    const { name, place, day, start, end } = editing ?? NEW_CLASS;
    // Classes from a file can have times between the steps, which the time fields reject.
    return { name, place, day, start: snapTime(start), end: snapTime(end) };
  });
  const [error, setError] = useState('');
  // End time from before the start time was edited. Working from it means a half-typed
  // start (11 PM on the way to 11 AM) doesn't leave the end time moved.
  const endBefore = useRef(input.end);

  // Also scrolls the form into view.
  const isEditing = !!editing;
  useEffect(() => {
    if (isEditing) nameRef.current?.focus();
  }, [isEditing]);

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
        onSubmit({ ...input, name: input.name.trim(), place: input.place.trim() });
      }}
    >
      {editing && <p className="mb-3 text-sm text-[var(--muted)] break-words">Editing {editing.name}</p>}
      <div className="grid gap-4 items-end md:grid-cols-[2fr_2fr_1.2fr_2fr_auto]">
        <label className={LABEL}>
          <span>Class name</span>
          <input ref={nameRef} className={FIELD} value={input.name} onChange={(e) => change({ name: e.target.value })} />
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
        <div className="flex gap-2">
          <button className="flex-1 whitespace-nowrap rounded-lg bg-[var(--bar)] text-[var(--bar-ink)] px-5 py-2 text-sm font-bold hover:opacity-85 transition-opacity">{editing ? 'Save' : 'Add class'}</button>
          {editing && <button type="button" onClick={onCancel} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-[var(--foreground)] transition-colors">Cancel</button>}
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </form>
  );
}
