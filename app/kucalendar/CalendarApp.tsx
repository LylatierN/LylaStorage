'use client';

import { useEffect, useState } from 'react';
import {
  CAMPUSES, KINDS, PROGRAMS, addMonths, byDate, codeFor, currentCalendar, dayLabel, eventsFor, load, localToday, monthLabel, monthOf,
  openingMonth, save, studyYears,
  type Saved,
} from './calendar';
import EventList from './EventList';
import MonthGrid from './MonthGrid';
import type { AcademicCalendar, Program } from './types';

const BUTTON =
  'rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium hover:border-[var(--foreground)] disabled:opacity-40 disabled:pointer-events-none transition-colors';
const SELECT = 'mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)]';

export default function CalendarApp({ shared }: { shared: AcademicCalendar[] }) {
  const [state, setState] = useState<Saved | null>(null);
  const [year, setYear] = useState(0);
  const [today, setToday] = useState('');
  const [month, setMonth] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  // Restored after mount, not in useState, so the server and first client render match.
  useEffect(() => {
    const now = localToday();
    const saved = load();
    const calendar = currentCalendar(shared, now);
    /* eslint-disable react-hooks/set-state-in-effect */
    setToday(now);
    setState(saved);
    if (calendar) {
      setYear(calendar.year);
      setMonth(openingMonth(calendar, now));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [shared]);

  const update = (next: Saved) => {
    setState(next);
    save(next);
  };

  const showYear = (calendar: AcademicCalendar) => {
    setYear(calendar.year);
    setMonth(openingMonth(calendar, today));
    setSelected(null);
  };

  // Holds the space until the saved choices are read, so what follows does not jump.
  if (!state) return <div className="min-h-dvh" />;
  const calendar = shared.find((c) => c.year === year);
  if (!calendar) return <p className="px-4 py-16 text-center text-[var(--muted)]">No calendar has been added yet.</p>;

  const years = studyYears(calendar);
  const studyYear = Math.min(years.count, Math.max(1, (calendar.year % 100) - (state.code ?? codeFor(calendar, 1)) + 1));
  const events = eventsFor(calendar, { ...state, studyYear });
  const undated = events.filter((e) => !e.start);
  const nextMonth = addMonths(month, 1);
  const listed = events
    .filter((e) => e.start && (selected ? e.start <= selected && e.end >= selected : e.start < `${nextMonth}-01` && e.end >= `${month}-01`))
    .sort(byDate);

  const go = (to: string) => {
    setMonth(to);
    setSelected(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-8">
      <div className="flex flex-wrap items-end gap-3">
        <label className="w-full text-sm text-[var(--muted)] sm:w-36">
          Academic year
          <select
            className={SELECT}
            value={calendar.year}
            onChange={(e) => showYear(shared.find((c) => c.year === Number(e.target.value))!)}
          >
            {shared.map((c) => <option key={c.year} value={c.year}>{c.year}</option>)}
          </select>
        </label>
        <label className="w-full text-sm text-[var(--muted)] sm:w-72">
          Program
          <select className={SELECT} value={state.program} onChange={(e) => update({ ...state, program: e.target.value as Program })}>
            {PROGRAMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label className="w-full text-sm text-[var(--muted)] sm:w-60">
          Your year
          <select className={SELECT} value={studyYear} onChange={(e) => update({ ...state, code: codeFor(calendar, Number(e.target.value)) })}>
            {Array.from({ length: years.count }, (_, i) => i + 1).map((n) => {
              const older = years.openEnded && n === years.count;
              return <option key={n} value={n}>Year {n}{older && ' and above'} (รหัส {codeFor(calendar, n)}{older && ' or lower'})</option>;
            })}
          </select>
        </label>
        <label className="w-full text-sm text-[var(--muted)] sm:w-60">
          Campus
          <select className={SELECT} value={state.campus} onChange={(e) => update({ ...state, campus: e.target.value })}>
            <option value="">All campuses</option>
            {CAMPUSES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-2 py-2 text-sm">
          <input type="checkbox" className="size-4" checked={state.staff} onChange={(e) => update({ ...state, staff: e.target.checked })} />
          Show staff timeline
        </label>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-label="Month" className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 aria-live="polite" className="mr-auto font-display text-xl font-semibold sm:text-2xl">{monthLabel(month)}</h2>
            <button className={BUTTON} aria-label="Previous month" onClick={() => go(addMonths(month, -1))}>←</button>
            <button className={BUTTON} onClick={() => go(monthOf(today))}>Today</button>
            <button className={BUTTON} aria-label="Next month" onClick={() => go(nextMonth)}>→</button>
          </div>
          <MonthGrid month={month} today={today} events={events} selected={selected} onSelect={(day) => setSelected(day === selected ? null : day)} />
          <p className="text-xs text-[var(--muted)]">Read from Kasetsart University&rsquo;s undergraduate calendar PDF. This is not an official page, so confirm important dates with the university.</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
            {KINDS.map((k) => (
              <li key={k.id} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-3 rounded-sm" style={{ background: k.color }} />{k.label}
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">{selected ? dayLabel(selected) : 'This month'}</h2>
              {selected && <button className="text-sm underline-offset-4 hover:underline" onClick={() => setSelected(null)}>Show month</button>}
            </div>
            {listed.length ? <EventList events={listed} /> : <p className="py-3 text-sm text-[var(--muted)]">Nothing scheduled.</p>}
          </section>
          {undated.length > 0 && (
            <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="font-display text-lg font-semibold">No set date</h2>
              <EventList events={undated} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
