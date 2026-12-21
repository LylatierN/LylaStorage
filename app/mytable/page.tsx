'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { downloadBlob } from '@/lib/download';
import ClassForm from './ClassForm';
import { renderPNG } from './render';
import { DAYS, loadClasses, parseText, saveClasses, toText, type ClassInput, type ClassItem } from './schedule';
import Timetable from './Timetable';

const BUTTON =
  'rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium hover:border-[var(--foreground)] disabled:opacity-40 disabled:pointer-events-none transition-colors';

const withIds = (items: ClassInput[]): ClassItem[] => {
  const now = Date.now();
  return items.map((item, i) => ({ ...item, id: now + i }));
};

const count = (n: number) => `${n} ${n === 1 ? 'class' : 'classes'}`;

export default function MyTable() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  // An opened file waiting for the user to choose replace or add.
  const [pending, setPending] = useState<ClassInput[] | null>(null);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  // Undefined again if the class is deleted or replaced while it is being edited.
  const editing = classes.find((c) => c.id === editingId);

  // Restored after mount, not in useState, so the server and first client render match.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClasses(loadClasses());
  }, []);

  const update = (next: ClassItem[]) => {
    setClasses(next);
    saveClasses(next);
    setPending(null);
    setError('');
  };

  function submitClass(item: ClassInput) {
    if (editing) update(classes.map((c) => (c.id === editing.id ? { ...item, id: c.id } : c)));
    else update([...classes, ...withIds([item])]);
    setEditingId(null);
  }

  async function openFile(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setPending(null);
    setError('');
    try {
      const items = parseText(await file.text());
      if (classes.length) setPending(items);
      else update(withIds(items));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file.');
    }
    input.value = ''; // so the same file can be chosen again
  }

  async function saveImage() {
    const blob = await renderPNG(classes);
    if (blob) downloadBlob(blob, 'timetable.png');
    else setError('Could not create the image.');
  }

  function deleteAll() {
    if (window.confirm(`Delete ${count(classes.length)}? This cannot be undone.`)) update([]);
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8 space-y-5">
      <div className="flex flex-wrap justify-end gap-2">
        <label className={`${BUTTON} cursor-pointer focus-within:border-[var(--foreground)]`}>
          Open .txt
          <input type="file" accept=".txt" onChange={openFile} className="sr-only" />
        </label>
        <button className={BUTTON} disabled={!classes.length} onClick={() => downloadBlob(new Blob([toText(classes)], { type: 'text/plain' }), 'timetable_classes.txt')}>Save .txt</button>
        <button className={BUTTON} disabled={!classes.length} onClick={saveImage}>Save image</button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-400 px-4 py-3 text-sm text-red-200">{error}</p>}
      {pending && (
        <div role="status" className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--bar)] px-4 py-3 text-sm">
          <p className="mr-auto">The file has {count(pending.length)}. Replace your timetable, or add to it?</p>
          <button className={BUTTON} onClick={() => update(withIds(pending))}>Replace</button>
          <button className={BUTTON} onClick={() => update([...classes, ...withIds(pending)])}>Add</button>
          <button className={BUTTON} onClick={() => setPending(null)}>Cancel</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl bg-[var(--surface)] p-4">
        <Timetable classes={classes} onSelect={setEditingId} />
      </div>

      <ClassForm key={editing?.id ?? 'new'} editing={editing} onSubmit={submitClass} onCancel={() => setEditingId(null)} />

      <section className="rounded-xl bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="font-display text-2xl font-semibold">Classes</h2>
          {classes.length > 0 && <button className="text-sm text-red-300 hover:underline underline-offset-4 py-2" onClick={deleteAll}>Delete all</button>}
        </div>
        {classes.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            No classes yet. Add one above, or open a .txt file with one class per line: name, day (MON–SAT), start, end, place.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {classes.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-12 shrink-0 rounded py-0.5 text-center text-xs font-bold text-black" style={{ background: DAYS.find((d) => d.id === c.day)?.color }}>{c.day}</span>
                <div className="min-w-0 flex-1 sm:flex sm:gap-3">
                  <p className="truncate font-medium sm:flex-1">{c.name}</p>
                  <p className="shrink-0 text-[var(--muted)]">{c.start} – {c.end}</p>
                </div>
                <button className="shrink-0 px-2 py-1 hover:underline underline-offset-4" aria-label={`Edit ${c.name}`} onClick={() => setEditingId(c.id)}>Edit</button>
                <button className="shrink-0 px-2 py-1 text-red-300 hover:underline underline-offset-4" aria-label={`Delete ${c.name}`} onClick={() => update(classes.filter((x) => x.id !== c.id))}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
