import type { ReactNode } from "react";
import { readEntries, readMeta, type ResumeEntry } from "@/lib/resume";
import PrintButton from "./PrintButton";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10 last:mb-0">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)] mb-4 border-b border-[var(--border)] pb-2">
        {title}
      </h2>
      {children}
    </section>
  );
}

function EntryList({ entries }: { entries: ResumeEntry[] }) {
  return (
    <div className="space-y-6">
      {entries.map((entry) => (
        <div key={entry.title}>
          <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
            <div>
              <p className="font-medium">{entry.title}</p>
              {entry.subtitle && <p className="text-xs text-[var(--muted)]">{entry.subtitle}</p>}
            </div>
            <div className="flex items-center gap-3">
              {entry.link && (
                <a
                  href={entry.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] underline underline-offset-2 transition-colors print:hidden"
                >
                  {entry.linkLabel}
                </a>
              )}
              {entry.label && <span className="text-xs text-[var(--muted)]">{entry.label}</span>}
            </div>
          </div>
          <ul className="text-sm text-[var(--muted)] space-y-1 list-disc list-inside">
            {entry.bullets.map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Resume() {
  const meta = readMeta();

  return (
    <main className="min-h-screen px-6 py-14 max-w-3xl mx-auto">
      <p className="text-xs text-[var(--muted)] mb-6">Last update: {meta.lastUpdate}</p>

      <header className="mb-10 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight mb-1">{meta.name}</h1>
          <p className="text-sm text-[var(--muted)]">{meta.subtitle}</p>
        </div>
        <PrintButton />
      </header>

      <div className="text-sm text-[var(--muted)] flex flex-wrap gap-x-4 gap-y-1 mb-10 print:text-black">
        <span>📍 {meta.contact.location}</span>
        <span>📞 {meta.contact.phone}</span>
        <span>✉️ {meta.contact.email}</span>
      </div>

      <Section title="Experience">
        <EntryList entries={readEntries("experience")} />
      </Section>

      <Section title="Projects">
        <EntryList entries={readEntries("projects")} />
      </Section>

      <Section title="Education">
        {readEntries("education").map((edu) => (
          <div key={edu.title} className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <p className="font-medium">{edu.title}</p>
              <p className="text-sm text-[var(--muted)]">{edu.degree}</p>
              <p className="text-sm text-[var(--muted)]">{edu.detail}</p>
            </div>
            <span className="text-xs text-[var(--muted)]">{edu.period}</span>
          </div>
        ))}
      </Section>

      <Section title="Skills">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {meta.skills.map(({ label, value }) => (
            <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <p className="text-xs text-[var(--muted)] mb-1">{label}</p>
              <p>{value}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Languages">
        <div className="flex gap-6 text-sm">
          {meta.languages.map(({ name, level }) => (
            <div key={name}>
              <p className="font-medium">{name}</p>
              <p className="text-[var(--muted)]">{level}</p>
            </div>
          ))}
        </div>
      </Section>
    </main>
  );
}
