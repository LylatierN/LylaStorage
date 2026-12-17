import Link from "next/link";

/**
 * Header for a full-screen project. Coloured by --bar and --bar-ink, which
 * each project sets in its own theme class.
 */
export default function ProjectBar({ title }: { title: string }) {
  const link = "text-sm font-medium underline-offset-4 hover:underline py-2";
  return (
    <header className="shrink-0 h-14 px-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-[var(--bar)] text-[var(--bar-ink)]">
      <Link href="/" className={`${link} justify-self-start`}>← Home</Link>
      <h1 className="font-display text-xl font-semibold">{title}</h1>
      <Link href="/contact" className={`${link} justify-self-end`}>Contact me</Link>
    </header>
  );
}
