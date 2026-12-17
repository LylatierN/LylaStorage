'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Editor from './Editor';
import {
  WELCOME_NOTE,
  deleteNoteData,
  indexFlags,
  indexNotes,
  listNotes,
  openIndex,
  type NoteMeta,
  type OpenDoc,
} from '@/lib/notes/store';

const LAST_OPEN_KEY = 'lyla-notes-last-open';

const buttonClass =
  'px-3 py-1.5 rounded-md text-sm border border-[var(--border)] hover:border-[var(--foreground)] transition-colors';

export default function NotesApp() {
  const indexRef = useRef<OpenDoc | null>(null);
  const contentRef = useRef<(() => string) | null>(null);
  const [notes, setNotes] = useState<NoteMeta[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [welcomeId, setWelcomeId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const select = useCallback((id: string | null) => {
    setActiveId(id);
    if (id) localStorage.setItem(LAST_OPEN_KEY, id);
    else localStorage.removeItem(LAST_OPEN_KEY);
  }, []);

  const addNote = useCallback((title: string) => {
    const id = crypto.randomUUID();
    indexNotes(indexRef.current!.doc).set(id, { title, createdAt: Date.now() });
    select(id);
    return id;
  }, [select]);

  useEffect(() => {
    let closed = false;
    const index = openIndex();
    indexRef.current = index;

    index.ready.then(
      () => {
        if (closed) return;
        const refresh = () => setNotes(listNotes(index.doc));
        indexNotes(index.doc).observe(refresh);
        refresh();

        const flags = indexFlags(index.doc);
        if (!flags.get('welcomed')) {
          flags.set('welcomed', true);
          setWelcomeId(addNote('Welcome to RTnotes'));
        } else {
          const all = listNotes(index.doc);
          const last = localStorage.getItem(LAST_OPEN_KEY);
          setActiveId((all.find((n) => n.id === last) ?? all[0])?.id ?? null);
        }
        setStatus('ready');
      },
      () => {
        if (!closed) setStatus('failed');
      },
    );

    return () => {
      closed = true;
      index.close();
    };
  }, [addNote]);

  const updateTitle = useCallback((id: string, title: string) => {
    const map = indexNotes(indexRef.current!.doc);
    const meta = map.get(id);
    if (meta && meta.title !== title) map.set(id, { ...meta, title });
  }, []);

  const active = notes.find((n) => n.id === activeId);

  function exportNote() {
    if (!active || !contentRef.current) return;
    const url = URL.createObjectURL(new Blob([contentRef.current()], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.title.replace(/[\\/:*?"<>|]/g, '-')}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function deleteNote() {
    if (!active || !window.confirm(`Delete "${active.title}"? This can't be undone.`)) return;
    const { id } = active;
    select(notes.find((n) => n.id !== id)?.id ?? null);
    indexNotes(indexRef.current!.doc).delete(id);
    // Completes once the editor has closed its connection to the note.
    void deleteNoteData(id);
  }

  if (status === 'failed') {
    return (
      <p role="alert" className="max-w-3xl mx-auto px-6 py-14 text-sm text-[var(--muted)]">
        Notes can&apos;t open because the browser is blocking local storage. Private windows
        sometimes do this; try a normal window.
      </p>
    );
  }
  if (status === 'loading') return null;

  return (
    <>
      <aside className="flex flex-col shrink-0 max-h-44 md:max-h-none md:w-60 border-b md:border-b-0 md:border-r border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold">Your notes</h2>
          <button type="button" className={buttonClass} onClick={() => addNote('Untitled')}>
            New note
          </button>
        </div>
        <ul className="overflow-y-auto px-2 pb-3 space-y-0.5">
          {notes.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => select(n.id)}
                aria-current={n.id === activeId ? 'true' : undefined}
                className={`w-full truncate text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
                  n.id === activeId
                    ? 'bg-[var(--border)] text-[var(--foreground)]'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {n.title}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {active ? (
        <section className="flex flex-col flex-1 min-w-0 min-h-0">
          <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-[var(--border)]">
            <p className="text-xs text-[var(--muted)]">Saved in this browser</p>
            <div className="flex gap-2">
              <button type="button" className={buttonClass} onClick={exportNote}>Export</button>
              <button type="button" className={buttonClass} onClick={deleteNote}>Delete</button>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <Editor
              key={active.id}
              noteId={active.id}
              initialContent={active.id === welcomeId ? WELCOME_NOTE : undefined}
              onTitleChange={updateTitle}
              contentRef={contentRef}
            />
          </div>
        </section>
      ) : (
        <div className="flex-1 grid place-items-center text-sm text-[var(--muted)]">
          No notes yet. Create one to start writing.
        </div>
      )}
    </>
  );
}
