import type { AcademicCalendar, CalendarEvent, Program } from './types';

// --- Dates, kept as ISO strings and counted in UTC so time zones cannot shift them ---

const DAY = 86_400_000;
const toDay = (iso: string) => Date.parse(iso) / DAY;
export const addDays = (iso: string, days: number) => new Date((toDay(iso) + days) * DAY).toISOString().slice(0, 10);

export const localToday = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
};

/** Months are "2026-06". */
export const monthOf = (iso: string) => iso.slice(0, 7);
export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
};

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });

export const monthLabel = (month: string) =>
  `${format(`${month}-01`, { month: 'long' })} ${month.slice(0, 4)} (${Number(month.slice(0, 4)) + 543})`;
export const dayLabel = (iso: string) => format(iso, { weekday: 'long', day: 'numeric', month: 'long' });

export function rangeLabel({ start, end }: Pick<CalendarEvent, 'start' | 'end'>): string {
  const day = (iso: string) => format(iso, { weekday: 'short', day: 'numeric', month: 'short' });
  return start === end ? day(start) : `${day(start)} – ${day(end)}`;
}

/** The weeks a month covers, Sunday first, as the first day of each. */
export function weeksOf(month: string): string[] {
  const first = `${month}-01`;
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const weeks: string[] = [];
  for (let day = addDays(first, -new Date(first).getUTCDay()); day <= last; day = addDays(day, 7)) weeks.push(day);
  return weeks;
}

export interface Bar { event: CalendarEvent; column: number; span: number; lane: number; starts: boolean }

/** Places a week's events in lanes so that none overlap. */
export function layOutWeek(events: CalendarEvent[], week: string): Bar[] {
  const weekEnd = addDays(week, 6);
  const laneEnds: number[] = [];
  return events
    .filter((e) => e.start && e.start <= weekEnd && e.end >= week)
    .sort(byDate)
    .map((event) => {
      const column = Math.max(0, toDay(event.start) - toDay(week));
      const last = Math.min(6, toDay(event.end) - toDay(week));
      const free = laneEnds.findIndex((end) => end < column);
      const lane = free === -1 ? laneEnds.length : free;
      laneEnds[lane] = last;
      return { event, column, span: last - column + 1, lane, starts: event.start >= week };
    });
}

/** By start; of those that start together, the longest first. */
export const byDate = (a: CalendarEvent, b: CalendarEvent) =>
  a.start.localeCompare(b.start) || b.end.localeCompare(a.end);

// --- Choosing what applies to a student ---

export const PROGRAMS: { id: Program; label: string }[] = [
  { id: 'thai', label: 'Thai (หลักสูตรภาษาไทย)' },
  { id: 'international', label: 'International (หลักสูตรนานาชาติ)' },
];

/** The student ID prefix of someone in a given year of study. */
export const codeFor = (calendar: AcademicCalendar, studyYear: number) => (calendar.year % 100) - studyYear + 1;

/** Years of study to offer. The last one is "and above" when the PDF groups older students. */
export function studyYears(calendar: AcademicCalendar): { count: number; openEnded: boolean } {
  const grouped = calendar.events.flatMap((e) => (e.orBelow && e.codes) || []);
  if (!grouped.length) return { count: 4, openEnded: false };
  return { count: Math.max(1, (calendar.year % 100) - Math.min(...grouped) + 1), openEnded: true };
}

export const CAMPUSES = [
  { id: 'บางเขน', label: 'Bangkhen (บางเขน)' },
  { id: 'กำแพงแสน', label: 'Kamphaeng Saen (กำแพงแสน)' },
  { id: 'ศรีราชา', label: 'Sriracha (ศรีราชา)' },
  { id: 'สกลนคร', label: 'Sakon Nakhon (สกลนคร)' },
];

export interface Filter {
  program: Program;
  studyYear: number;
  /** Empty for all campuses. */
  campus: string;
  staff: boolean;
}

export function eventsFor(calendar: AcademicCalendar, { program, studyYear, campus, staff }: Filter): CalendarEvent[] {
  const code = codeFor(calendar, studyYear);
  return calendar.events.filter(
    (e) =>
      e.programs.includes(program) &&
      (!e.codes || e.codes.includes(code) || (e.orBelow && code < Math.min(...e.codes))) &&
      (!campus || !e.campuses || e.campuses.includes(campus)) &&
      (staff || !e.staff),
  );
}

// --- Colours ---

export const KINDS = [
  { id: 'exam', label: 'Exams', color: '#ffb3a7', match: /วันสอบ|สอบวัดผล|วันทดสอบ/ },
  { id: 'term', label: 'Term dates', color: '#9be08a', match: /วันเปิดภาค|วันปิดภาค|สุดท้ายของการสอน/ },
  { id: 'graduation', label: 'Graduation', color: '#d9c2ff', match: /ขอจบ|จะจบ|ปริญญาบัตร|สำเร็จการศึกษา/ },
  { id: 'registration', label: 'Registration and fees', color: '#ffd966', match: /ลงทะเบียน|ขึ้นทะเบียน|ชำระเงิน|ค่าธรรมเนียม|ถอนวิชา|เปลี่ยนแปลงรายวิชา|เทียบโอน/ },
  { id: 'other', label: 'Other', color: '#a9d5f5', match: /(?:)/ },
];

export const kindOf = (event: CalendarEvent) => KINDS.find((k) => k.match.test(event.title))!;

// --- Storage ---

const STORAGE_KEY = 'calendar_state';

export interface Saved {
  program: Program;
  /** Kept instead of the year of study, so next year's calendar moves the student up a year. */
  code: number | null;
  /** Empty for all campuses. */
  campus: string;
  staff: boolean;
}

export function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return {
      program: saved?.program === 'international' ? 'international' : 'thai',
      code: typeof saved?.code === 'number' ? saved.code : null,
      campus: CAMPUSES.some((c) => c.id === saved?.campus) ? saved.campus : '',
      staff: saved?.staff === true,
    };
  } catch {
    return { program: 'thai', code: null, campus: '', staff: false };
  }
}

/** Does nothing when the browser refuses, as in some private windows. */
export function save(state: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

const firstDay = (calendar: AcademicCalendar) => calendar.events.map((e) => e.start).filter(Boolean).sort()[0];

/** Of calendars ordered newest first, the newest that has begun, so a new one takes over when its dates start. */
export const currentCalendar = (calendars: AcademicCalendar[], today: string): AcademicCalendar | undefined =>
  calendars.find((c) => firstDay(c) <= today) ?? calendars.at(-1);

/** Today's month if the calendar covers it, otherwise the month it starts in. */
export function openingMonth(calendar: AcademicCalendar, today: string): string {
  const first = firstDay(calendar);
  const last = calendar.events.map((e) => e.end).sort().at(-1)!;
  return monthOf(today >= first && today <= last ? today : first);
}
