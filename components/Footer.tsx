const YEAR = new Date().getFullYear();
const LAST_UPDATED = new Date().toLocaleDateString("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export default function Footer() {
  return (
    <footer className="py-8 px-6 text-center text-xs text-[var(--muted)]">
      <p>© {YEAR} Lylatier · Thanks for visiting</p>
      <p className="mt-1">Last updated: {LAST_UPDATED}</p>
    </footer>
  );
}
