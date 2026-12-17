import NotesLoader from "./NotesLoader";

export default function RTnotesPage() {
  return (
    <main className="flex flex-col md:flex-row flex-1 min-h-0">
      <NotesLoader />
    </main>
  );
}
