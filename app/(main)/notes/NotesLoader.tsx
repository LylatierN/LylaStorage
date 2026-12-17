'use client';

import dynamic from 'next/dynamic';

// The editor needs IndexedDB and the DOM, so it only runs in the browser.
const NotesApp = dynamic(() => import('./NotesApp'), { ssr: false });

export default function NotesLoader() {
  return <NotesApp />;
}
