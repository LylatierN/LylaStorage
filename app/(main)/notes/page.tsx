import type { Metadata } from 'next';
import NotesLoader from './NotesLoader';
import './notes.css';

export const metadata: Metadata = {
  title: 'Notes · Lylatier',
  description: 'A markdown editor that renders as you type',
};

export default function NotesPage() {
  return (
    <main className="flex flex-col md:flex-row h-[calc(100dvh-3.5rem)]">
      <NotesLoader />
    </main>
  );
}
