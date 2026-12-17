import * as Y from 'yjs';
import { IndexeddbPersistence, clearDocument } from 'y-indexeddb';

/**
 * Every note is its own Y.Doc, saved in its own IndexedDB database.
 * To share a note live later, connect a network provider to the doc
 * returned by openNote(); the editor itself does not need to change.
 */

// These names hold people's saved notes. Renaming them would lose those notes.
const INDEX_DB = 'lyla-notes-index';
const noteDb = (id: string) => `lyla-note-${id}`;

export interface NoteMeta {
  id: string;
  title: string;
  createdAt: number;
}

type StoredMeta = Omit<NoteMeta, 'id'>;

export interface OpenDoc {
  doc: Y.Doc;
  /** Resolves once saved content is loaded; rejects if storage is unavailable. */
  ready: Promise<void>;
  close: () => void;
}

function open(dbName: string): OpenDoc {
  const doc = new Y.Doc();
  const persistence = new IndexeddbPersistence(dbName, doc);
  const ready = new Promise<void>((resolve, reject) => {
    persistence.whenSynced.then(() => resolve());
    persistence._db.catch(reject);
  });
  return { doc, ready, close: () => doc.destroy() };
}

export const openIndex = () => open(INDEX_DB);
export const openNote = (id: string) => open(noteDb(id));
export const deleteNoteData = (id: string) => clearDocument(noteDb(id));

export const noteText = (doc: Y.Doc) => doc.getText('content');
export const indexNotes = (doc: Y.Doc) => doc.getMap<StoredMeta>('notes');
export const indexFlags = (doc: Y.Doc) => doc.getMap<boolean>('flags');

export function listNotes(doc: Y.Doc): NoteMeta[] {
  return Array.from(indexNotes(doc).entries())
    .map(([id, meta]) => ({ id, ...meta }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** A note's title is its first non-empty line, without markdown syntax. */
export function deriveTitle(markdown: string): string {
  const line = markdown.split('\n').find((l) => l.trim()) ?? '';
  const title = line
    .replace(/^\s*(?:#{1,6}\s+|>\s*|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)/, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|__|~~|[*`]/g, '')
    .trim();
  return title.slice(0, 80) || 'Untitled';
}

export const WELCOME_NOTE = `# Welcome to RTnotes

Markdown that **renders as you type**. Click into any *formatted* text to see its syntax.

## Try it

- [x] Open the editor
- [ ] Tick this box
- [ ] Start a new note

> Notes are saved in this browser only. Use **Export** to keep a copy.

Inline \`code\`, ~~strikethrough~~ and [links](https://www.markdownguide.org) work too. Cmd/Ctrl-click a link to open it.

\`\`\`js
const greet = (name) => \`Hello, \${name}!\`;
\`\`\`
`;
