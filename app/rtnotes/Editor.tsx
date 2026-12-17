'use client';

import { useEffect, useRef, useState } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { editorExtensions } from '@/lib/notes/editorSetup';
import { deriveTitle, noteText, openNote } from '@/lib/notes/store';

interface Props {
  noteId: string;
  /** Text to put in the note if it is empty once loaded. */
  initialContent?: string;
  onTitleChange: (id: string, title: string) => void;
  /** Gives the parent a way to read the current text, for export. */
  contentRef: React.RefObject<(() => string) | null>;
}

/** Mount with key={noteId}: each instance edits exactly one note. */
export default function Editor({ noteId, initialContent, onTitleChange, contentRef }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const initialRef = useRef(initialContent);
  const onTitleRef = useRef(onTitleChange);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    onTitleRef.current = onTitleChange;
  }, [onTitleChange]);

  useEffect(() => {
    let closed = false;
    let view: EditorView | undefined;
    const note = openNote(noteId);
    const text = noteText(note.doc);

    note.ready.then(
      () => {
        if (closed || !hostRef.current) return;
        if (initialRef.current && text.length === 0) text.insert(0, initialRef.current);

        const syncTitle = () => onTitleRef.current(noteId, deriveTitle(text.toString()));
        syncTitle();
        text.observe(syncTitle);

        view = new EditorView({
          state: EditorState.create({ doc: text.toString(), extensions: editorExtensions(text) }),
          parent: hostRef.current,
        });
        contentRef.current = () => text.toString();
        if (text.length === 0) view.focus();
        setStatus('ready');
      },
      () => {
        if (!closed) setStatus('failed');
      },
    );

    return () => {
      closed = true;
      contentRef.current = null;
      view?.destroy();
      note.close();
    };
  }, [noteId, contentRef]);

  return (
    <>
      {status === 'failed' && (
        <p role="alert" className="p-6 text-sm text-[var(--muted)]">
          This note can&apos;t be opened because the browser is blocking local storage. Private
          windows sometimes do this; try a normal window.
        </p>
      )}
      <div ref={hostRef} className="note-editor h-full" />
    </>
  );
}
